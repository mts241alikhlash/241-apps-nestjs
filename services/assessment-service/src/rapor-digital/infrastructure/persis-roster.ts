import { BadRequestException } from '@nestjs/common'
import ExcelJS from 'exceljs'
import type { PersisStudent } from './persis-package.js'

export const PERSIS_ROSTER_MAX_STUDENTS = 50

export async function buildPersisRoster(
  students: PersisStudent[],
): Promise<Buffer> {
  if (students.length > PERSIS_ROSTER_MAX_STUDENTS) {
    throw new BadRequestException('Daftar santri melebihi 50 orang')
  }
  const workbook = new ExcelJS.Workbook()
  const sheet = workbook.addWorksheet('Roster Santri')
  sheet.columns = [{ width: 16 }, { width: 40 }]
  sheet.getCell('A1').value = 'NIS'
  sheet.getCell('B1').value = 'Nama Santri'
  sheet.getRow(1).font = { bold: true }
  students.forEach((student, index) => {
    const row = index + 2
    const nis = sheet.getCell(`A${row}`)
    nis.numFmt = '@'
    nis.value = student.nis
    sheet.getCell(`B${row}`).value = student.name
  })
  return Buffer.from(await workbook.xlsx.writeBuffer())
}
