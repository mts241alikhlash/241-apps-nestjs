import { BadRequestException } from '@nestjs/common'
import ExcelJS from 'exceljs'
import { describe, expect, it } from 'vitest'
import { buildPersisRoster } from './persis-roster.js'

async function sheetOf(bytes: Buffer): Promise<ExcelJS.Worksheet | undefined> {
  const book = new ExcelJS.Workbook()
  await book.xlsx.load(new Uint8Array(bytes).buffer)
  return book.getWorksheet('Roster Santri')
}

describe('buildPersisRoster', () => {
  it('writes NIS as text and keeps the given order', async () => {
    const sheet = await sheetOf(
      await buildPersisRoster([
        { nis: '0012', name: 'Santri Satu' },
        { nis: '262707004', name: 'Santri Dua' },
      ]),
    )

    expect(sheet?.getCell('A1').value).toBe('NIS')
    expect(sheet?.getCell('B1').value).toBe('Nama Santri')
    expect(sheet?.getCell('A2').value).toBe('0012')
    expect(sheet?.getCell('A2').numFmt).toBe('@')
    expect(sheet?.getCell('B2').value).toBe('Santri Satu')
    expect(sheet?.getCell('A3').value).toBe('262707004')
  })

  it('refuses more than fifty students', async () => {
    const students = Array.from({ length: 51 }, (_, index) => ({
      nis: String(index),
      name: `Santri ${index}`,
    }))

    await expect(buildPersisRoster(students)).rejects.toThrow(
      new BadRequestException('Daftar santri melebihi 50 orang'),
    )
  })
})
