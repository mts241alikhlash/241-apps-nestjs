import { describe, expect, it } from 'vitest'
import {
  CLEANLINESS_PROGRAM_NAME,
  DAURAH_PROGRAM_NAME,
  DEFAULT_SUBJECT_MAPPING,
  PERSIS_BAND_COUNT,
  TAHFIZ_SUBJECT_NAME,
  cocurricularCategory,
  daurahCategory,
  defaultBandDescriptions,
  sameName,
} from './persis-rules.js'

describe('defaultBandDescriptions', () => {
  it('writes one sentence per score band, naming the subject', () => {
    const descriptions = defaultBandDescriptions('Tafsir')

    expect(descriptions).toHaveLength(PERSIS_BAND_COUNT)
    expect(descriptions[0]).toBe(
      'Belum memahami materi Tafsir, perlu bimbingan lebih lanjut.',
    )
    expect(descriptions[3]).toBe('Memahami materi Tafsir dengan baik.')
    expect(descriptions[4]).toBe('Sangat memahami materi Tafsir.')
  })
})

describe('daurahCategory', () => {
  const thresholds = { mt: 85, st: 70 }

  it('reaches MT at the upper threshold', () => {
    expect(daurahCategory(85, thresholds)).toBe('MT')
  })

  it('stays ST from the lower threshold up to just below the upper one', () => {
    expect(daurahCategory(84, thresholds)).toBe('ST')
    expect(daurahCategory(70, thresholds)).toBe('ST')
  })

  it('falls to BS below the lower threshold', () => {
    expect(daurahCategory(69, thresholds)).toBe('BS')
  })
})

describe('DEFAULT_SUBJECT_MAPPING', () => {
  it('maps the fifteen subjects the school teaches and leaves Hadis Adab out', () => {
    expect(Object.keys(DEFAULT_SUBJECT_MAPPING)).toHaveLength(15)
    expect(DEFAULT_SUBJECT_MAPPING.Akhlak).toBe('Akidah Akhlak')
    expect(DEFAULT_SUBJECT_MAPPING.Fikih).toBe('Fikih')
    expect(DEFAULT_SUBJECT_MAPPING['Sejarah Peradaban Islam']).toBe(
      'Sejarah Kebudayaan Islam',
    )
    expect(DEFAULT_SUBJECT_MAPPING['Lughah Arabiyah']).toBe('Bahasa Arab')
    expect(DEFAULT_SUBJECT_MAPPING['Hadis Adab']).toBeUndefined()
    expect(DEFAULT_SUBJECT_MAPPING.Kepersisan).toBe("Kejam'iyyahan")
    expect(DEFAULT_SUBJECT_MAPPING[TAHFIZ_SUBJECT_NAME]).toBe('Tahfidz')
  })

  it('names the program filled from the tahfiz score', () => {
    expect(DAURAH_PROGRAM_NAME).toBe('Daurah Santri')
  })
})

describe('cocurricularCategory', () => {
  it('turns the cocurricular predicate into a program category', () => {
    expect(CLEANLINESS_PROGRAM_NAME).toBe(
      'Pembiasaan Membersihkan Lingkungan Satuan Pendidikan',
    )
    expect(cocurricularCategory('SB')).toBe('MT')
    expect(cocurricularCategory('B')).toBe('ST')
    expect(cocurricularCategory('C')).toBe('BS')
    expect(cocurricularCategory('K')).toBe('BS')
    expect(cocurricularCategory(null)).toBe('BD')
  })
})

describe('sameName', () => {
  it('ignores case and surrounding spaces', () => {
    expect(sameName(' tauhid ', 'Tauhid')).toBe(true)
    expect(sameName('Tafsir', "Tafsir Al-Qur'an")).toBe(false)
  })
})
