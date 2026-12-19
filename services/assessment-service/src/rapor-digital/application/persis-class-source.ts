import { Injectable } from '@nestjs/common'
import { IAcademicLookupPort } from '../../platform/academic-lookup/academic-lookup.port.js'
import { IProfileLookupPort } from '../../platform/profile-lookup/profile-lookup.port.js'
import {
  COCURRICULAR_LEVELS,
  type CocurricularLevel,
} from '../../cocurricular/cocurricular.constants.js'
import { BuildRaporDataUseCase } from '../../rapor-format/application/use-cases/build-rapor-data.use-case.js'
import { roundHalfUp } from '../../report-card/application/services/calculate-subject-grades.js'

export interface PersisClassStudent {
  nis: string
  name: string
  scores: Map<string, number>
  cocurricularLevel: CocurricularLevel | null
}

export interface PersisClassData {
  semesterId: string
  classCode: string
  academicYear: string
  semesterName: 'Ganjil' | 'Genap'
  students: PersisClassStudent[]
  teacherBySubject: Map<string, string>
  subjectNames: Set<string>
}

export abstract class IPersisClassSource {
  abstract load(classroomId: string, userId: string): Promise<PersisClassData>
}

export const subjectKey = (name: string) => name.trim().toLowerCase()

export interface PersisClassInput {
  semesterId: string
  classCode: string
  academicYear: string
  semesterTypeName: string
  students: {
    studentNis: string
    studentName: string
    subjects: { subject: { name: string; score: number } }[]
    cocurriculars?: { level: string }[]
  }[]
  assignments: { subjectName: string; teacherName: string | null }[]
}

function levelOf(value: string | undefined): CocurricularLevel | null {
  return COCURRICULAR_LEVELS.find((level) => level === value) ?? null
}

export function toPersisClassData(input: PersisClassInput): PersisClassData {
  return {
    semesterId: input.semesterId,
    classCode: input.classCode,
    academicYear: input.academicYear,
    semesterName: /genap/i.test(input.semesterTypeName) ? 'Genap' : 'Ganjil',
    students: input.students.map((student) => ({
      nis: student.studentNis,
      name: student.studentName,
      cocurricularLevel: levelOf(student.cocurriculars?.[0]?.level),
      scores: new Map(
        student.subjects.map(({ subject }) => [
          subjectKey(subject.name),
          roundHalfUp(subject.score),
        ]),
      ),
    })),
    teacherBySubject: new Map(
      input.assignments.flatMap((assignment) =>
        assignment.teacherName
          ? [[subjectKey(assignment.subjectName), assignment.teacherName]]
          : [],
      ),
    ),
    subjectNames: new Set([
      ...input.assignments.map((assignment) =>
        subjectKey(assignment.subjectName),
      ),
      ...input.students.flatMap((student) =>
        student.subjects.map(({ subject }) => subjectKey(subject.name)),
      ),
    ]),
  }
}

@Injectable()
export class RaporPersisClassSource extends IPersisClassSource {
  constructor(
    private readonly rapor: BuildRaporDataUseCase,
    private readonly academic: IAcademicLookupPort,
    private readonly profiles: IProfileLookupPort,
  ) {
    super()
  }

  async load(classroomId: string): Promise<PersisClassData> {
    const data = await this.rapor.buildLive(
      classroomId,
      undefined,
      undefined,
      'rapor',
    )
    const [classroom] = await this.academic.listClassrooms([classroomId])
    const semester = await this.academic.findSemester(data.semesterId)
    const assignments = await this.academic.listTeachingAssignmentsByClassroom(
      classroomId,
      data.semesterId,
    )
    const userIds = [
      ...new Set(
        assignments.flatMap((assignment) =>
          assignment.employeeUserId ? [assignment.employeeUserId] : [],
        ),
      ),
    ]
    const nameByUser = new Map(
      (await this.profiles.findByUserIds(userIds)).map((profile) => [
        profile.userId,
        profile.name,
      ]),
    )
    return toPersisClassData({
      semesterId: data.semesterId,
      classCode: classroom?.code ?? '',
      academicYear: semester?.academicYearName ?? '',
      semesterTypeName: semester?.typeName ?? '',
      students: data.students,
      assignments: assignments.map((assignment) => ({
        subjectName: assignment.subjectName,
        teacherName: assignment.employeeUserId
          ? (nameByUser.get(assignment.employeeUserId) ?? null)
          : null,
      })),
    })
  }
}
