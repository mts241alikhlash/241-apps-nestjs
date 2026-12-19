import { BadRequestException } from '@nestjs/common'
import { Test, type TestingModule } from '@nestjs/testing'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DownloadFilledPersisPackageUseCase } from '../../application/use-cases/download-filled-persis-package.use-case.js'
import { DownloadPersisRosterUseCase } from '../../application/use-cases/download-persis-roster.use-case.js'
import { GetPersisClassStatusUseCase } from '../../application/use-cases/get-persis-class-status.use-case.js'
import { GetRaporDigitalSettingUseCase } from '../../application/use-cases/get-rapor-digital-setting.use-case.js'
import { ReplaceRaporDigitalSettingUseCase } from '../../application/use-cases/replace-rapor-digital-setting.use-case.js'
import { UploadPersisPackageUseCase } from '../../application/use-cases/upload-persis-package.use-case.js'
import { RaporDigitalController } from './rapor-digital.controller.js'

const user = { id: 'user-1', permissions: ['rapor-digital.manage'] }

const status = {
  package: { packageCode: 'PKT-1', uploadedAt: '2026-12-17T08:00:00.000Z' },
  subjects: [
    {
      persisName: 'Tafsir',
      sourceSubject: "Tafsir Al-Qur'an",
      teacher: 'Asep',
      scored: 2,
      total: 3,
      state: 'incomplete' as const,
    },
  ],
  programs: [{ name: 'Daurah Santri', counts: { MT: 1, ST: 2 } }],
}

describe('RaporDigitalController', () => {
  let controller: RaporDigitalController
  const getSetting = { execute: vi.fn() }
  const replaceSetting = { execute: vi.fn() }
  const roster = { execute: vi.fn() }
  const upload = { execute: vi.fn() }
  const classStatus = { execute: vi.fn() }
  const filled = { execute: vi.fn() }
  const res = { set: vi.fn() }

  beforeEach(async () => {
    vi.clearAllMocks()
    const module: TestingModule = await Test.createTestingModule({
      controllers: [RaporDigitalController],
      providers: [
        { provide: GetRaporDigitalSettingUseCase, useValue: getSetting },
        {
          provide: ReplaceRaporDigitalSettingUseCase,
          useValue: replaceSetting,
        },
        { provide: DownloadPersisRosterUseCase, useValue: roster },
        { provide: UploadPersisPackageUseCase, useValue: upload },
        { provide: GetPersisClassStatusUseCase, useValue: classStatus },
        { provide: DownloadFilledPersisPackageUseCase, useValue: filled },
      ],
    }).compile()
    controller = module.get(RaporDigitalController)
  })

  it('returns the setting as lists the web can edit', async () => {
    getSetting.execute.mockResolvedValue({
      subjectMapping: { Tafsir: "Tafsir Al-Qur'an", Akhlak: null },
      bandDescriptions: { Tafsir: ['a', 'b', 'c', 'd', 'e'] },
      daurahMt: 85,
      daurahSt: 70,
    })

    const dto = await controller.getSetting()

    expect(dto.subjectMapping).toContainEqual({
      persisName: 'Tafsir',
      appSubject: "Tafsir Al-Qur'an",
    })
    expect(dto.subjectMapping).toContainEqual({
      persisName: 'Akhlak',
      appSubject: null,
    })
    expect(dto.subjectMapping).toContainEqual({
      persisName: 'Hadis Adab',
      appSubject: null,
    })
    expect(dto.bandDescriptions).toHaveLength(dto.subjectMapping.length)
    expect(dto.bandDescriptions).toContainEqual({
      persisName: 'Tafsir',
      descriptions: ['a', 'b', 'c', 'd', 'e'],
    })
    expect(dto.bandDescriptions).toContainEqual({
      persisName: 'Fikih',
      descriptions: expect.arrayContaining([
        'Memahami materi Fikih dengan baik.',
      ]),
    })
    expect(dto.daurahMt).toBe(85)
  })

  it('turns the edited lists back into a setting', async () => {
    replaceSetting.execute.mockImplementation((input: unknown) =>
      Promise.resolve(input),
    )

    await controller.replaceSetting({
      subjectMapping: [{ persisName: 'Tafsir', appSubject: 'Tafsir' }],
      bandDescriptions: [
        { persisName: 'Tafsir', descriptions: ['a', 'b', 'c', 'd', 'e'] },
      ],
      daurahMt: 90,
      daurahSt: 75,
    })

    expect(replaceSetting.execute).toHaveBeenCalledWith({
      subjectMapping: { Tafsir: 'Tafsir' },
      bandDescriptions: { Tafsir: ['a', 'b', 'c', 'd', 'e'] },
      daurahMt: 90,
      daurahSt: 75,
    })
  })

  it('uploads a zip and returns the class status', async () => {
    upload.execute.mockResolvedValue(status)

    const dto = await controller.uploadPackage(user, 'class-1', {
      originalname: 'Paket_PKT-1_VII_A.zip',
      mimetype: 'application/zip',
      size: 1000,
      buffer: Buffer.from('zip'),
    })

    expect(upload.execute).toHaveBeenCalledWith(
      'class-1',
      'user-1',
      Buffer.from('zip'),
    )
    expect(dto.subjects[0]?.state).toBe('incomplete')
  })

  it('refuses an upload that is not a zip', async () => {
    await expect(
      controller.uploadPackage(user, 'class-1', {
        originalname: 'nilai.xlsx',
        mimetype: 'application/octet-stream',
        size: 1000,
        buffer: Buffer.from('x'),
      }),
    ).rejects.toThrow(BadRequestException)
    expect(upload.execute).not.toHaveBeenCalled()
  })

  it('downloads the filled package as an attachment', async () => {
    filled.execute.mockResolvedValue({
      fileName: 'Rapor_Digital_PKT-1_VII-A.zip',
      bytes: Buffer.from('zip'),
    })

    await controller.downloadFilled(user, 'class-1', res)

    expect(res.set).toHaveBeenCalledWith(
      expect.objectContaining({
        'Content-Type': 'application/zip',
        'Content-Disposition': expect.stringContaining(
          'Rapor_Digital_PKT-1_VII-A.zip',
        ),
      }),
    )
  })
})
