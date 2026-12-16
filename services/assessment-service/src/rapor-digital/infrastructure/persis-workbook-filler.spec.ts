import ExcelJS from 'exceljs'
import JSZip from 'jszip'
import { beforeAll, describe, expect, it } from 'vitest'
import { buildPersisPackageFixture } from '../testing/persis-package.fixture.js'
import { readPersisPackage, type PersisPackage } from './persis-package.js'
import {
  fillProgramWorkbook,
  fillSubjectWorkbook,
} from './persis-workbook-filler.js'

const students = [
  { nis: '0012', name: 'Santri Satu' },
  { nis: '0045', name: 'Santri Dua' },
  { nis: '0078', name: 'Santri Tiga' },
]

const descriptions = ['d1', 'd2', 'd3', 'd4', 'd5']

let pkg: PersisPackage

beforeAll(async () => {
  pkg = await readPersisPackage(
    await buildPersisPackageFixture({
      className: 'VII-A',
      academicYear: '2026/2027',
      semester: 'Ganjil',
      students,
    }),
  )
})

const subjectBytes = () => {
  const file = pkg.subjectFiles.get('MTS-TAFSIR')
  if (!file) throw new Error('fixture subject missing')
  return file.bytes
}

async function workbook(bytes: Buffer): Promise<ExcelJS.Workbook> {
  const book = new ExcelJS.Workbook()
  await book.xlsx.load(new Uint8Array(bytes).buffer)
  return book
}

async function entries(bytes: Buffer): Promise<Map<string, string>> {
  const zip = await JSZip.loadAsync(bytes)
  const out = new Map<string, string>()
  for (const name of Object.keys(zip.files)) {
    const entry = zip.file(name)
    if (entry) out.set(name, await entry.async('string'))
  }
  return out
}

describe('fillSubjectWorkbook', () => {
  it('writes the teacher, the band descriptions and each student score', async () => {
    const filled = await fillSubjectWorkbook(subjectBytes(), {
      teacher: 'Asep Hidayat, S.Pd.I',
      descriptions,
      scores: new Map([
        ['0012', 72],
        ['0045', 0],
      ]),
    })
    const book = await workbook(filled)

    expect(book.getWorksheet('Deskripsi Mapel')?.getCell('B10').value).toBe(
      'Asep Hidayat, S.Pd.I',
    )
    const bands = book.getWorksheet('Acuan Nilai')
    expect(
      [6, 7, 8, 9, 10].map((row) => bands?.getCell(`D${row}`).value),
    ).toEqual(descriptions)
    const scores = book.getWorksheet('Nilai Mapel')
    expect(scores?.getCell('E2').value).toBe(72)
    expect(scores?.getCell('E3').value).toBe(0)
    expect(scores?.getCell('E4').value).toBeNull()
  })

  it('leaves every other part untouched, keeps protection and asks Excel to recalculate', async () => {
    const before = await entries(subjectBytes())
    const filled = await fillSubjectWorkbook(subjectBytes(), {
      teacher: 'Guru',
      descriptions,
      scores: new Map([['0012', 80]]),
    })
    const after = await entries(filled)

    expect([...after.keys()].sort()).toEqual([...before.keys()].sort())
    const changed = [...after].filter(
      ([name, text]) => before.get(name) !== text,
    )
    expect(changed.map(([name]) => name).sort()).toEqual([
      'xl/workbook.xml',
      'xl/worksheets/sheet1.xml',
      'xl/worksheets/sheet2.xml',
      'xl/worksheets/sheet3.xml',
    ])
    expect(after.get('xl/workbook.xml')).toContain('fullCalcOnLoad="1"')
    for (const sheet of ['sheet1', 'sheet2', 'sheet3']) {
      expect(after.get(`xl/worksheets/${sheet}.xml`)).toContain(
        '<sheetProtection',
      )
    }
  })
})

describe('fillProgramWorkbook', () => {
  it('fills the given programs per student and leaves the others alone', async () => {
    const filled = await fillProgramWorkbook(
      pkg.programFile.bytes,
      new Map([
        [
          'PU01',
          new Map([
            ['0012', 'MT'],
            ['0045', 'ST'],
            ['0078', 'BS'],
          ]),
        ],
        [
          'PU02',
          new Map([
            ['0012', 'TB'],
            ['0045', 'TB'],
            ['0078', 'TB'],
          ]),
        ],
      ]),
    )
    const book = await workbook(filled)
    const column = (sheet: string) =>
      [2, 3, 4].map(
        (row) =>
          book.worksheets
            .find((ws) => ws.name.startsWith(sheet))
            ?.getCell(`G${row}`).value,
      )

    expect(column('PU01')).toEqual(['MT', 'ST', 'BS'])
    expect(column('PU02')).toEqual(['TB', 'TB', 'TB'])
    expect(column('PU06')).toEqual(['TB', 'TB', 'TB'])
  })
})
