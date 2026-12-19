import { BadRequestException } from '@nestjs/common'
import JSZip from 'jszip'
import { describe, expect, it } from 'vitest'
import { DECOMPRESSED_TOO_LARGE_MESSAGE } from '../../rdm/infrastructure/rdm-zip.js'
import { buildPersisPackageFixture } from '../testing/persis-package.fixture.js'
import {
  INVALID_PERSIS_PACKAGE_MESSAGE,
  readPersisPackage,
} from './persis-package.js'

const students = [
  { nis: '0012', name: 'Santri Satu' },
  { nis: '0045', name: 'Santri Dua' },
]

const fixture = () =>
  buildPersisPackageFixture({
    className: 'VII-A',
    academicYear: '2026/2027',
    semester: 'Ganjil',
    students,
  })

describe('readPersisPackage', () => {
  it('reads the class, the subjects, the programs and the students', async () => {
    const pkg = await readPersisPackage(await fixture())

    expect(pkg.packageCode).toBe('PKT-FIXTURE1')
    expect(pkg.className).toBe('VII-A')
    expect(pkg.academicYear).toBe('2026/2027')
    expect(pkg.semester).toBe('Ganjil')
    expect(pkg.templateVersion).toBe(3)
    expect(pkg.studentCount).toBe(2)
    expect(pkg.subjects.map((subject) => subject.name)).toEqual([
      'Tafsir',
      'Tahsin dan Tahfiz',
    ])
    expect([...pkg.subjectFiles.keys()].sort()).toEqual([
      'MTS-TAFSIR',
      'MTS-TAHSIN',
    ])
    expect(pkg.programs.map((program) => program.code)).toEqual([
      'PU01',
      'PU02',
      'PU03',
      'PU06',
    ])
    expect(pkg.programs[3]?.applicable).toBe(false)
    expect(pkg.programFile.path).toMatch(/^Program Unggulan\//)
    expect(pkg.students).toEqual(students)
  })

  it('rejects a buffer that is not a zip', async () => {
    await expect(readPersisPackage(Buffer.from('not a zip'))).rejects.toThrow(
      new BadRequestException(INVALID_PERSIS_PACKAGE_MESSAGE),
    )
  })

  it('rejects a zip without a manifest', async () => {
    const zip = new JSZip()
    zip.file('Mapel/01.xlsx', 'x')
    const bytes = await zip.generateAsync({ type: 'nodebuffer' })

    await expect(readPersisPackage(bytes)).rejects.toThrow(
      INVALID_PERSIS_PACKAGE_MESSAGE,
    )
  })

  it('rejects a template version it does not know', async () => {
    const bytes = await buildPersisPackageFixture({
      className: 'VII-A',
      academicYear: '2026/2027',
      semester: 'Ganjil',
      students,
      templateVersion: 4,
    })

    await expect(readPersisPackage(bytes)).rejects.toThrow(
      INVALID_PERSIS_PACKAGE_MESSAGE,
    )
  })

  it('stops a package that grows too large when extracted', async () => {
    await expect(readPersisPackage(await fixture(), 1000)).rejects.toThrow(
      DECOMPRESSED_TOO_LARGE_MESSAGE,
    )
  })
})
