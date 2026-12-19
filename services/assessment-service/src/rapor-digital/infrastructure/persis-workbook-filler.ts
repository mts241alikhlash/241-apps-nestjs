import { BadRequestException } from '@nestjs/common'
import type JSZip from 'jszip'
import {
  findRows,
  parseCells,
  readCellText,
  type CellWriteTarget,
} from '../../rdm/infrastructure/rdm-sheet-xml.js'
import {
  applyRowTargets,
  loadSharedStrings,
  loadWorkbookZip,
  resolveWorkbookSheets,
  type SheetPart,
} from '../../rdm/infrastructure/rdm-template-patcher.js'
import {
  createDecompressionBudget,
  readEntryText,
  type DecompressionBudget,
} from '../../rdm/infrastructure/rdm-zip.js'
import {
  SUBJECT_BANDS_SHEET,
  SUBJECT_DESCRIPTION_SHEET,
  SUBJECT_SCORES_SHEET,
} from './persis-package.js'

export interface SubjectFill {
  teacher: string
  descriptions: string[]
  scores: ReadonlyMap<string, number>
}

const FIRST_BAND_ROW = 6
const NIS_COLUMN = 3

interface OpenWorkbook {
  zip: JSZip
  sheets: SheetPart[]
  sharedStrings: string[]
  budget: DecompressionBudget
}

async function openWorkbook(bytes: Buffer): Promise<OpenWorkbook> {
  const budget = createDecompressionBudget()
  const zip = await loadWorkbookZip(bytes)
  const sheets = await resolveWorkbookSheets(zip, budget)
  return {
    zip,
    sheets,
    sharedStrings: await loadSharedStrings(zip, budget),
    budget,
  }
}

async function patchSheet(
  book: OpenWorkbook,
  sheet: SheetPart,
  targetsFor: (sheetXml: string) => Map<number, CellWriteTarget[]>,
): Promise<void> {
  const entry = book.zip.file(sheet.partPath)
  if (!entry) {
    throw new BadRequestException(`Sheet "${sheet.name}" tidak ditemukan`)
  }
  const sheetXml = await readEntryText(entry, book.budget)
  book.zip.file(
    sheet.partPath,
    applyRowTargets(sheetXml, targetsFor(sheetXml), sheet.name),
  )
}

function sheetNamed(book: OpenWorkbook, name: string): SheetPart {
  const sheet = book.sheets.find((part) => part.name === name)
  if (!sheet) throw new BadRequestException(`Sheet "${name}" tidak ditemukan`)
  return sheet
}

function stringTarget(
  ref: string,
  colNum: number,
  value: string,
): CellWriteTarget {
  return { ref, colNum, payload: { kind: 'string', value } }
}

function targetsByNis(
  sheetXml: string,
  sharedStrings: string[],
  valueOf: (nis: string) => CellWriteTarget['payload'] | null,
  column: { letter: string; num: number },
): Map<number, CellWriteTarget[]> {
  const targets = new Map<number, CellWriteTarget[]>()
  for (const row of findRows(sheetXml)) {
    if (row.rowNumber < 2) continue
    const nisCell = parseCells(row.innerXml).find(
      (cell) => cell.colNum === NIS_COLUMN,
    )
    const nis = nisCell ? readCellText(nisCell, sharedStrings) : null
    const payload = nis ? valueOf(nis) : null
    if (!payload) continue
    targets.set(row.rowNumber, [
      { ref: `${column.letter}${row.rowNumber}`, colNum: column.num, payload },
    ])
  }
  return targets
}

async function requestRecalculation(book: OpenWorkbook): Promise<void> {
  const entry = book.zip.file('xl/workbook.xml')
  if (!entry) throw new BadRequestException('Workbook tidak valid')
  const xml = await readEntryText(entry, book.budget)
  const calcPr = /<calcPr\b([^>]*?)\s*\/>/
  const patched = calcPr.test(xml)
    ? xml.replace(
        calcPr,
        (_, attrs: string) =>
          `<calcPr${attrs.replace(/\s+fullCalcOnLoad="[^"]*"/, '')} fullCalcOnLoad="1"/>`,
      )
    : xml.replace(/(<extLst\b|<\/workbook>)/, '<calcPr fullCalcOnLoad="1"/>$1')
  book.zip.file('xl/workbook.xml', patched)
}

function save(book: OpenWorkbook): Promise<Buffer> {
  return book.zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
}

export async function fillSubjectWorkbook(
  bytes: Buffer,
  input: SubjectFill,
): Promise<Buffer> {
  const book = await openWorkbook(bytes)

  await patchSheet(
    book,
    sheetNamed(book, SUBJECT_DESCRIPTION_SHEET),
    () => new Map([[10, [stringTarget('B10', 2, input.teacher)]]]),
  )
  await patchSheet(
    book,
    sheetNamed(book, SUBJECT_BANDS_SHEET),
    () =>
      new Map(
        input.descriptions.map((text, index) => {
          const row = FIRST_BAND_ROW + index
          return [row, [stringTarget(`D${row}`, 4, text)]]
        }),
      ),
  )
  await patchSheet(book, sheetNamed(book, SUBJECT_SCORES_SHEET), (xml) =>
    targetsByNis(
      xml,
      book.sharedStrings,
      (nis) => {
        const score = input.scores.get(nis)
        return score === undefined ? null : { kind: 'number', value: score }
      },
      { letter: 'E', num: 5 },
    ),
  )
  await requestRecalculation(book)
  return save(book)
}

export async function fillProgramWorkbook(
  bytes: Buffer,
  categories: ReadonlyMap<string, ReadonlyMap<string, string>>,
): Promise<Buffer> {
  const book = await openWorkbook(bytes)
  for (const sheet of book.sheets) {
    const code = /^(PU\d+)\s/.exec(sheet.name)?.[1]
    const byNis = code ? categories.get(code) : undefined
    if (!byNis) continue
    await patchSheet(book, sheet, (xml) =>
      targetsByNis(
        xml,
        book.sharedStrings,
        (nis) => {
          const category = byNis.get(nis)
          return category ? { kind: 'string', value: category } : null
        },
        { letter: 'G', num: 7 },
      ),
    )
  }
  await requestRecalculation(book)
  return save(book)
}
