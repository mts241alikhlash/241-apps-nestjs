import { BadRequestException } from '@nestjs/common'
import JSZip from 'jszip'
import { z } from 'zod'
import { RDM_MAX_UNCOMPRESSED_BYTES } from '../../rdm/constants/rdm.constants.js'
import {
  findRows,
  parseCells,
  readCellText,
} from '../../rdm/infrastructure/rdm-sheet-xml.js'
import {
  loadSharedStrings,
  resolveWorkbookSheets,
} from '../../rdm/infrastructure/rdm-template-patcher.js'
import {
  createDecompressionBudget,
  readEntryBuffer,
  readEntryText,
  type DecompressionBudget,
} from '../../rdm/infrastructure/rdm-zip.js'

export const INVALID_PERSIS_PACKAGE_MESSAGE =
  'File ini bukan paket Rapor Digital PERSIS yang didukung'

export const SUPPORTED_TEMPLATE_VERSION = 3

export const SUBJECT_DESCRIPTION_SHEET = 'Deskripsi Mapel'
export const SUBJECT_BANDS_SHEET = 'Acuan Nilai'
export const SUBJECT_SCORES_SHEET = 'Nilai Mapel'

export interface PersisManifestSubject {
  code: string
  name: string
}

export interface PersisManifestProgram {
  code: string
  name: string
  applicable: boolean
}

export interface PersisPackageFile {
  path: string
  bytes: Buffer
}

export interface PersisStudent {
  nis: string
  name: string
}

export interface PersisPackage {
  packageCode: string
  className: string
  academicYear: string
  semester: string
  templateVersion: number
  studentCount: number
  subjects: PersisManifestSubject[]
  programs: PersisManifestProgram[]
  subjectFiles: Map<string, PersisPackageFile>
  programFile: PersisPackageFile
  students: PersisStudent[]
}

export type SheetCells = Map<number, Map<number, string | null>>

const manifestSchema = z.object({
  manifest: z.object({
    packageCode: z.string().min(1),
    className: z.string().min(1),
    academicYear: z.string().min(1),
    semester: z.string().min(1),
    templateVersion: z.number(),
    studentCount: z.number().int(),
    subjects: z.array(z.object({ code: z.string(), name: z.string() })),
    programs: z.array(
      z.object({
        code: z.string(),
        name: z.string(),
        applicable: z.boolean().optional(),
      }),
    ),
  }),
})

const invalid = () => new BadRequestException(INVALID_PERSIS_PACKAGE_MESSAGE)

async function loadZip(bytes: Buffer): Promise<JSZip> {
  try {
    return await JSZip.loadAsync(bytes)
  } catch {
    throw invalid()
  }
}

export async function readSheetCells(
  workbook: Buffer,
  sheetName: string,
  budget: DecompressionBudget,
): Promise<SheetCells> {
  const zip = await loadZip(workbook)
  const sheet = (await resolveWorkbookSheets(zip, budget)).find(
    (part) => part.name === sheetName,
  )
  const entry = sheet ? zip.file(sheet.partPath) : null
  if (!entry) throw invalid()
  const sharedStrings = await loadSharedStrings(zip, budget)
  const cells: SheetCells = new Map()
  for (const row of findRows(await readEntryText(entry, budget))) {
    const values = new Map<number, string | null>()
    for (const cell of parseCells(row.innerXml)) {
      values.set(cell.colNum, readCellText(cell, sharedStrings))
    }
    cells.set(row.rowNumber, values)
  }
  return cells
}

async function readManifest(zip: JSZip, budget: DecompressionBudget) {
  const entry = zip.file('manifest.json')
  if (!entry) throw invalid()
  let json: unknown
  try {
    json = JSON.parse(await readEntryText(entry, budget))
  } catch (error) {
    if (error instanceof BadRequestException) throw error
    throw invalid()
  }
  const parsed = manifestSchema.safeParse(json)
  if (!parsed.success) throw invalid()
  if (parsed.data.manifest.templateVersion !== SUPPORTED_TEMPLATE_VERSION) {
    throw invalid()
  }
  return parsed.data.manifest
}

function readStudents(cells: SheetCells): PersisStudent[] {
  const students: PersisStudent[] = []
  for (const [rowNumber, values] of [...cells].sort((a, b) => a[0] - b[0])) {
    if (rowNumber < 2) continue
    const nis = values.get(3)
    if (!nis) continue
    students.push({ nis, name: values.get(4) ?? '' })
  }
  return students
}

export async function readPersisPackage(
  bytes: Buffer,
  maxUncompressedBytes: number = RDM_MAX_UNCOMPRESSED_BYTES,
): Promise<PersisPackage> {
  const budget = createDecompressionBudget(maxUncompressedBytes)
  const zip = await loadZip(bytes)
  const manifest = await readManifest(zip, budget)
  const knownCodes = new Set(manifest.subjects.map((subject) => subject.code))

  const subjectFiles = new Map<string, PersisPackageFile>()
  for (const entry of zip.file(/^Mapel\/[^/]+\.xlsx$/)) {
    const fileBytes = await readEntryBuffer(entry, budget)
    const description = await readSheetCells(
      fileBytes,
      SUBJECT_DESCRIPTION_SHEET,
      budget,
    )
    const code = description.get(7)?.get(6)
    if (code && knownCodes.has(code)) {
      subjectFiles.set(code, { path: entry.name, bytes: fileBytes })
    }
  }
  if (manifest.subjects.some((subject) => !subjectFiles.has(subject.code))) {
    throw invalid()
  }

  const programEntry = zip.file(/^Program Unggulan\/[^/]+\.xlsx$/)[0]
  if (!programEntry) throw invalid()
  const programFile = {
    path: programEntry.name,
    bytes: await readEntryBuffer(programEntry, budget),
  }

  const firstSubject = manifest.subjects[0]
  const firstFile = firstSubject ? subjectFiles.get(firstSubject.code) : null
  if (!firstFile) throw invalid()
  const students = readStudents(
    await readSheetCells(firstFile.bytes, SUBJECT_SCORES_SHEET, budget),
  )

  return {
    packageCode: manifest.packageCode,
    className: manifest.className,
    academicYear: manifest.academicYear,
    semester: manifest.semester,
    templateVersion: manifest.templateVersion,
    studentCount: manifest.studentCount,
    subjects: manifest.subjects.map(({ code, name }) => ({ code, name })),
    programs: manifest.programs.map((program) => ({
      code: program.code,
      name: program.name,
      applicable: program.applicable !== false,
    })),
    subjectFiles,
    programFile,
    students,
  }
}
