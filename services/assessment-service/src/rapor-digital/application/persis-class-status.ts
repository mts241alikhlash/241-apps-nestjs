import { BadRequestException } from '@nestjs/common'
import {
  CLEANLINESS_PROGRAM_NAME,
  DAURAH_PROGRAM_NAME,
  TAHFIZ_SUBJECT_NAME,
  cocurricularCategory,
  daurahCategory,
  sameName,
} from '../domain/persis-rules.js'
import type {
  RaporDigitalPackageRecord,
  RaporDigitalSettingEntity,
} from '../domain/rapor-digital.repository.js'
import type { PersisPackage } from '../infrastructure/persis-package.js'
import { subjectKey, type PersisClassData } from './persis-class-source.js'

export type PersisSubjectState = 'ready' | 'incomplete' | 'unmapped'

export interface PersisSubjectStatus {
  persisName: string
  sourceSubject: string | null
  teacher: string | null
  scored: number
  total: number
  state: PersisSubjectState
}

export interface PersisProgramStatus {
  name: string
  counts: Record<string, number>
}

export interface PersisClassStatus {
  package: { packageCode: string; uploadedAt: string } | null
  subjects: PersisSubjectStatus[]
  programs: PersisProgramStatus[]
}

const classKey = (name: string) =>
  name.replace(/[^A-Za-z0-9]/g, '').toUpperCase()

export function assertPackageMatchesClass(
  pkg: PersisPackage,
  data: PersisClassData,
): void {
  const sameClass = classKey(pkg.className) === classKey(data.classCode)
  const samePeriod =
    sameName(pkg.semester, data.semesterName) &&
    sameName(pkg.academicYear, data.academicYear)
  if (!sameClass || !samePeriod) {
    throw new BadRequestException(
      `Paket ini untuk kelas ${pkg.className} semester ${pkg.semester} ${pkg.academicYear}, bukan kelas ${data.classCode} semester ${data.semesterName} ${data.academicYear}.`,
    )
  }
  const inPackage = new Set(pkg.students.map((student) => student.nis))
  const inClass = new Set(data.students.map((student) => student.nis))
  const onlyPackage = [...inPackage].filter((nis) => !inClass.has(nis))
  const onlyClass = [...inClass].filter((nis) => !inPackage.has(nis))
  if (onlyPackage.length || onlyClass.length) {
    throw new BadRequestException(
      `Daftar santri paket tidak sama dengan kelas. Hanya di paket: ${onlyPackage.join(', ') || '-'}. Hanya di aplikasi: ${onlyClass.join(', ') || '-'}. Buat paket baru di website Rapor Digital PERSIS.`,
    )
  }
}

export function sourceSubjectOf(
  setting: RaporDigitalSettingEntity,
  persisName: string,
): string | null {
  const key = Object.keys(setting.subjectMapping).find((name) =>
    sameName(name, persisName),
  )
  return key ? (setting.subjectMapping[key] ?? null) : null
}

export function subjectStatuses(
  pkg: PersisPackage,
  data: PersisClassData,
  setting: RaporDigitalSettingEntity,
): PersisSubjectStatus[] {
  const total = data.students.length
  return pkg.subjects.map((subject) => {
    const source = sourceSubjectOf(setting, subject.name)
    if (!source || !data.subjectNames.has(subjectKey(source))) {
      return {
        persisName: subject.name,
        sourceSubject: source,
        teacher: null,
        scored: 0,
        total,
        state: 'unmapped',
      }
    }
    const scored = data.students.filter((student) =>
      student.scores.has(subjectKey(source)),
    ).length
    return {
      persisName: subject.name,
      sourceSubject: source,
      teacher: data.teacherBySubject.get(subjectKey(source)) ?? null,
      scored,
      total,
      state: scored === total && total > 0 ? 'ready' : 'incomplete',
    }
  })
}

export function programCategories(
  pkg: PersisPackage,
  data: PersisClassData,
  setting: RaporDigitalSettingEntity,
): Map<string, Map<string, string>> {
  const tahfiz = sourceSubjectOf(setting, TAHFIZ_SUBJECT_NAME)
  const categories = new Map<string, Map<string, string>>()
  for (const program of pkg.programs) {
    if (!program.applicable) continue
    const byNis = new Map<string, string>()
    for (const student of data.students) {
      if (sameName(program.name, CLEANLINESS_PROGRAM_NAME)) {
        byNis.set(student.nis, cocurricularCategory(student.cocurricularLevel))
        continue
      }
      if (!sameName(program.name, DAURAH_PROGRAM_NAME)) {
        byNis.set(student.nis, 'TB')
        continue
      }
      const score = tahfiz ? student.scores.get(subjectKey(tahfiz)) : undefined
      if (score !== undefined) {
        byNis.set(
          student.nis,
          daurahCategory(score, { mt: setting.daurahMt, st: setting.daurahSt }),
        )
      }
    }
    categories.set(program.code, byNis)
  }
  return categories
}

function programStatuses(
  pkg: PersisPackage,
  categories: Map<string, Map<string, string>>,
): PersisProgramStatus[] {
  return pkg.programs.flatMap((program) => {
    const byNis = categories.get(program.code)
    if (!byNis) return []
    const counts: Record<string, number> = {}
    for (const category of byNis.values()) {
      counts[category] = (counts[category] ?? 0) + 1
    }
    return [{ name: program.name, counts }]
  })
}

export function buildClassStatus(
  record: RaporDigitalPackageRecord | null,
  pkg: PersisPackage | null,
  data: PersisClassData,
  setting: RaporDigitalSettingEntity,
): PersisClassStatus {
  if (!record || !pkg) return { package: null, subjects: [], programs: [] }
  return {
    package: {
      packageCode: record.packageCode,
      uploadedAt: record.uploadedAt.toISOString(),
    },
    subjects: subjectStatuses(pkg, data, setting),
    programs: programStatuses(pkg, programCategories(pkg, data, setting)),
  }
}
