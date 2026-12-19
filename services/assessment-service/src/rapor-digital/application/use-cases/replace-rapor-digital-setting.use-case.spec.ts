import { BadRequestException } from '@nestjs/common'
import { describe, expect, it } from 'vitest'
import { DEFAULT_SUBJECT_MAPPING } from '../../domain/persis-rules.js'
import type { RaporDigitalSettingEntity } from '../../domain/rapor-digital.repository.js'
import { InMemoryRaporDigitalRepository } from '../../testing/in-memory-rapor-digital.repository.js'
import { GetRaporDigitalSettingUseCase } from './get-rapor-digital-setting.use-case.js'
import { ReplaceRaporDigitalSettingUseCase } from './replace-rapor-digital-setting.use-case.js'

const valid = (): RaporDigitalSettingEntity => ({
  subjectMapping: { ...DEFAULT_SUBJECT_MAPPING, Akhlak: null },
  bandDescriptions: { Tafsir: ['a', 'b', 'c', 'd', 'e'] },
  daurahMt: 85,
  daurahSt: 70,
})

describe('GetRaporDigitalSettingUseCase', () => {
  it('returns the agreed defaults before anything is saved', async () => {
    const setting = await new GetRaporDigitalSettingUseCase(
      new InMemoryRaporDigitalRepository(),
    ).execute()

    expect(setting.subjectMapping).toEqual(DEFAULT_SUBJECT_MAPPING)
    expect(setting.bandDescriptions).toEqual({})
    expect(setting.daurahMt).toBe(85)
    expect(setting.daurahSt).toBe(70)
  })
})

describe('ReplaceRaporDigitalSettingUseCase', () => {
  it('stores a valid setting and returns it', async () => {
    const repository = new InMemoryRaporDigitalRepository()
    const saved = await new ReplaceRaporDigitalSettingUseCase(
      repository,
    ).execute(valid())

    expect(saved).toEqual(valid())
    expect(await repository.getSetting()).toEqual(valid())
  })

  it.each([[['a', 'b', 'c', 'd']], [['a', 'b', ' ', 'd', 'e']]])(
    'rejects band descriptions %j',
    async (descriptions) => {
      const input = { ...valid(), bandDescriptions: { Tafsir: descriptions } }

      await expect(
        new ReplaceRaporDigitalSettingUseCase(
          new InMemoryRaporDigitalRepository(),
        ).execute(input),
      ).rejects.toThrow(
        new BadRequestException('Setiap rentang nilai wajib punya deskripsi'),
      )
    },
  )

  it.each([
    [70, 70],
    [60, 70],
    [101, 70],
    [85, -1],
  ])('rejects Daurah Santri limits mt %i st %i', async (daurahMt, daurahSt) => {
    await expect(
      new ReplaceRaporDigitalSettingUseCase(
        new InMemoryRaporDigitalRepository(),
      ).execute({ ...valid(), daurahMt, daurahSt }),
    ).rejects.toThrow(
      new BadRequestException('Batas Daurah Santri tidak valid'),
    )
  })
})
