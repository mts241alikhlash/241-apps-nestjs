import type { CocurricularLevel } from '../../cocurricular/cocurricular.constants.js'

export const PERSIS_BAND_COUNT = 5

export const TAHFIZ_SUBJECT_NAME = 'Tahsin dan Tahfiz'

export const DAURAH_PROGRAM_NAME = 'Daurah Santri'

export const CLEANLINESS_PROGRAM_NAME =
  'Pembiasaan Membersihkan Lingkungan Satuan Pendidikan'

export type CocurricularProgramCategory = 'MT' | 'ST' | 'BS' | 'BD'

const COCURRICULAR_PROGRAM_CATEGORIES: Readonly<
  Record<CocurricularLevel, CocurricularProgramCategory>
> = Object.freeze({ SB: 'MT', B: 'ST', C: 'BS', K: 'BS' })

export type DaurahCategory = 'MT' | 'ST' | 'BS'

export interface DaurahThresholds {
  mt: number
  st: number
}

export const DEFAULT_SUBJECT_MAPPING: Readonly<Record<string, string>> =
  Object.freeze({
    [TAHFIZ_SUBJECT_NAME]: 'Tahfidz',
    Tafsir: "Tafsir Al-Qur'an",
    'Matan Hadis/Pilihan': 'Hadits',
    'Musthalah Hadis': 'Mustholah Hadits',
    Tauhid: 'Tauhid',
    'Ushul Fikih': 'Ushul Fiqih',
    'Ilmu Faraid': 'Syariah / Faroidh',
    'Ilmu Nahwu': 'Nahwu',
    'Ilmu Sharaf': 'Shorof',
    'Ilmu Balaghah': 'Balaghoh',
    Kepersisan: "Kejam'iyyahan",
    Akhlak: 'Akidah Akhlak',
    Fikih: 'Fikih',
    'Sejarah Peradaban Islam': 'Sejarah Kebudayaan Islam',
    'Lughah Arabiyah': 'Bahasa Arab',
  })

export const PERSIS_MTS_SUBJECT_NAMES: readonly string[] = [
  TAHFIZ_SUBJECT_NAME,
  'Tafsir',
  'Musthalah Hadis',
  'Hadis Adab',
  'Matan Hadis/Pilihan',
  'Tauhid',
  'Akhlak',
  'Fikih',
  'Ushul Fikih',
  'Ilmu Faraid',
  'Sejarah Peradaban Islam',
  'Lughah Arabiyah',
  'Ilmu Nahwu',
  'Ilmu Sharaf',
  'Ilmu Balaghah',
  'Kepersisan',
]

export function defaultBandDescriptions(subjectName: string): string[] {
  return [
    `Belum memahami materi ${subjectName}, perlu bimbingan lebih lanjut.`,
    `Kurang memahami materi ${subjectName}.`,
    `Cukup memahami materi ${subjectName}.`,
    `Memahami materi ${subjectName} dengan baik.`,
    `Sangat memahami materi ${subjectName}.`,
  ]
}

export function daurahCategory(
  score: number,
  thresholds: DaurahThresholds,
): DaurahCategory {
  if (score >= thresholds.mt) return 'MT'
  if (score >= thresholds.st) return 'ST'
  return 'BS'
}

export function cocurricularCategory(
  level: CocurricularLevel | null,
): CocurricularProgramCategory {
  return level ? COCURRICULAR_PROGRAM_CATEGORIES[level] : 'BD'
}

export function sameName(a: string, b: string): boolean {
  return a.trim().toLowerCase() === b.trim().toLowerCase()
}
