import type { CocurricularLevel } from '../../cocurricular/cocurricular.constants.js'
import {
  IPersisClassSource,
  type PersisClassData,
} from '../application/persis-class-source.js'

export interface FakeStudent {
  nis: string
  name: string
  scores: Record<string, number>
  cocurricularLevel?: CocurricularLevel
}

export function persisClassData(
  students: FakeStudent[],
  overrides: Partial<Omit<PersisClassData, 'students'>> = {},
): PersisClassData {
  return {
    semesterId: 'sem-1',
    classCode: 'VII-A',
    academicYear: '2026/2027',
    semesterName: 'Ganjil',
    teacherBySubject: new Map([
      ["tafsir al-qur'an", 'Asep Hidayat, S.Pd.I'],
      ['tahfidz', 'Lulu Hayatul Insani'],
    ]),
    subjectNames: new Set([
      "tafsir al-qur'an",
      'tahfidz',
      ...students.flatMap((student) =>
        Object.keys(student.scores).map((name) => name.toLowerCase()),
      ),
    ]),
    ...overrides,
    students: students.map((student) => ({
      nis: student.nis,
      name: student.name,
      cocurricularLevel: student.cocurricularLevel ?? null,
      scores: new Map(
        Object.entries(student.scores).map(([name, score]) => [
          name.toLowerCase(),
          score,
        ]),
      ),
    })),
  }
}

export class FakePersisClassSource extends IPersisClassSource {
  constructor(public data: PersisClassData) {
    super()
  }

  load(): Promise<PersisClassData> {
    return Promise.resolve(this.data)
  }
}
