import { describe, expect, it } from 'vitest'
import { toPersisClassData } from './persis-class-source.js'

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
})
