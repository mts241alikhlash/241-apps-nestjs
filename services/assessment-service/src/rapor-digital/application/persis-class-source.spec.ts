import { describe, expect, it, vi } from 'vitest'
import type { IAcademicLookupPort } from '../../platform/academic-lookup/academic-lookup.port.js'
import type { IProfileLookupPort } from '../../platform/profile-lookup/profile-lookup.port.js'
import type { BuildRaporDataUseCase } from '../../rapor-format/application/use-cases/build-rapor-data.use-case.js'
import {
  RaporPersisClassSource,
  toPersisClassData,
} from './persis-class-source.js'

describe('toPersisClassData', () => {
  it('keeps report order, rounds scores half up and keys subjects by lower-case name', () => {
    const data = toPersisClassData({
      semesterId: 'sem-1',
      classCode: 'VII-A',
      academicYear: '2026/2027',
      semesterTypeName: 'Semester Ganjil',
      students: [
        {
          studentNis: '0012',
          studentName: 'Santri Satu',
          subjects: [
            { subject: { name: "Tafsir Al-Qur'an", score: 72.5 } },
            { subject: { name: 'Tahfidz', score: 84.49 } },
          ],
          cocurriculars: [{ level: 'B' }, { level: 'SB' }],
        },
        { studentNis: '0045', studentName: 'Santri Dua', subjects: [] },
      ],
      assignments: [
        {
          subjectName: "Tafsir Al-Qur'an",
          teacherName: 'Asep Hidayat, S.Pd.I',
        },
        { subjectName: 'Fikih', teacherName: null },
      ],
    })

    expect(data.semesterName).toBe('Ganjil')
    expect(data.students.map((student) => student.nis)).toEqual([
      '0012',
      '0045',
    ])
    expect(data.students[0]?.scores.get("tafsir al-qur'an")).toBe(73)
    expect(data.students[0]?.scores.get('tahfidz')).toBe(84)
    expect(data.students[1]?.scores.size).toBe(0)
    expect(data.students[0]?.cocurricularLevel).toBe('B')
    expect(data.students[1]?.cocurricularLevel).toBeNull()
    expect(data.teacherBySubject.get("tafsir al-qur'an")).toBe(
      'Asep Hidayat, S.Pd.I',
    )
    expect(data.teacherBySubject.has('fikih')).toBe(false)
    expect([...data.subjectNames].sort()).toEqual([
      'fikih',
      "tafsir al-qur'an",
      'tahfidz',
    ])
  })

  it('reads an even semester as Genap', () => {
    const data = toPersisClassData({
      semesterId: 'sem-2',
      classCode: 'VII-A',
      academicYear: '2026/2027',
      semesterTypeName: 'Genap',
      students: [],
      assignments: [],
    })

    expect(data.semesterName).toBe('Genap')
  })

  it('reads the scores sent to the homeroom teacher, not the published snapshot', async () => {
    const live = {
      semesterId: 'sem-1',
      students: [
        {
          studentNis: '0012',
          studentName: 'Santri Satu',
          subjects: [{ subject: { name: 'Informatika', score: 90 } }],
          cocurriculars: [],
        },
      ],
    }
    const rapor = {
      buildLive: vi.fn().mockResolvedValue(live),
      execute: vi.fn().mockRejectedValue(new Error('snapshot used')),
    }
    const academic = {
      listClassrooms: vi.fn().mockResolvedValue([{ code: 'VII-A' }]),
      findSemester: vi.fn().mockResolvedValue({
        academicYearName: '2026/2027',
        typeName: 'Ganjil',
      }),
      listTeachingAssignmentsByClassroom: vi.fn().mockResolvedValue([]),
    }
    const profiles = { findByUserIds: vi.fn().mockResolvedValue([]) }
    const source = new RaporPersisClassSource(
      rapor as unknown as BuildRaporDataUseCase,
      academic as unknown as IAcademicLookupPort,
      profiles as unknown as IProfileLookupPort,
    )

    const data = await source.load('class-1')

    expect(rapor.buildLive).toHaveBeenCalledWith(
      'class-1',
      undefined,
      undefined,
      'rapor',
    )
    expect(data.students[0]?.scores.get('informatika')).toBe(90)
  })
})
