import { BadRequestException, NotFoundException } from '@nestjs/common'
import ExcelJS from 'exceljs'
import JSZip from 'jszip'
import { describe, expect, it } from 'vitest'
import { buildPersisPackageFixture } from '../../testing/persis-package.fixture.js'
import { InMemoryRaporDigitalRepository } from '../../testing/in-memory-rapor-digital.repository.js'
import {
  FakePersisClassSource,
  persisClassData,
  type FakeStudent,
} from '../../testing/fake-persis-class-source.js'
import { GetRaporDigitalSettingUseCase } from './get-rapor-digital-setting.use-case.js'
import { DownloadFilledPersisPackageUseCase } from './download-filled-persis-package.use-case.js'
import { DownloadPersisRosterUseCase } from './download-persis-roster.use-case.js'
import { GetPersisClassStatusUseCase } from './get-persis-class-status.use-case.js'
import { UploadPersisPackageUseCase } from './upload-persis-package.use-case.js'

const students: FakeStudent[] = [
  {
    nis: '0012',
    name: 'Santri Satu',
    scores: { "Tafsir Al-Qur'an": 72, Tahfidz: 90 },
    cocurricularLevel: 'SB',
  },
  {
    nis: '0045',
    name: 'Santri Dua',
    scores: { "Tafsir Al-Qur'an": 0, Tahfidz: 75 },
    cocurricularLevel: 'C',
  },
  { nis: '0078', name: 'Santri Tiga', scores: { Tahfidz: 60 } },
]

const packageFor = (
  over: Partial<{ className: string; semester: string; nis: string[] }> = {},
) =>
  buildPersisPackageFixture({
    className: over.className ?? 'VII A',
    academicYear: '2026/2027',
    semester: over.semester ?? 'Ganjil',
    students: (over.nis ?? students.map((s) => s.nis)).map((nis) => ({
      nis,
      name: `Santri ${nis}`,
    })),
    subjects: [
      { code: 'MTS-TAFSIR', name: 'Tafsir' },
      { code: 'MTS-TAHSIN', name: 'Tahsin dan Tahfiz' },
      { code: 'MTS-HADISADAB', name: 'Hadis Adab' },
    ],
  })

function setup(source = new FakePersisClassSource(persisClassData(students))) {
  const repository = new InMemoryRaporDigitalRepository()
  const settings = new GetRaporDigitalSettingUseCase(repository)
  return {
    repository,
    source,
    upload: new UploadPersisPackageUseCase(repository, source, settings),
    status: new GetPersisClassStatusUseCase(repository, source, settings),
    download: new DownloadFilledPersisPackageUseCase(
      repository,
      source,
      settings,
    ),
    roster: new DownloadPersisRosterUseCase(source),
  }
}

async function sheetValues(bytes: Buffer, sheet: string, cells: string[]) {
  const book = new ExcelJS.Workbook()
  await book.xlsx.load(new Uint8Array(bytes).buffer)
  const ws = book.worksheets.find((w) => w.name.startsWith(sheet))
  return cells.map((cell) => ws?.getCell(cell).value ?? null)
}

describe('UploadPersisPackageUseCase', () => {
  it('stores a package for the class and reports each subject', async () => {
    const { upload, repository } = setup()

    const status = await upload.execute('class-1', 'user-1', await packageFor())

    expect(repository.packages.get('class-1:sem-1')?.packageCode).toBe(
      'PKT-FIXTURE1',
    )
    expect(status.package?.packageCode).toBe('PKT-FIXTURE1')
    expect(status.subjects).toEqual([
      {
        persisName: 'Tafsir',
        sourceSubject: "Tafsir Al-Qur'an",
        teacher: 'Asep Hidayat, S.Pd.I',
        scored: 2,
        total: 3,
        state: 'incomplete',
      },
      {
        persisName: 'Tahsin dan Tahfiz',
        sourceSubject: 'Tahfidz',
        teacher: 'Lulu Hayatul Insani',
        scored: 3,
        total: 3,
        state: 'ready',
      },
      {
        persisName: 'Hadis Adab',
        sourceSubject: null,
        teacher: null,
        scored: 0,
        total: 3,
        state: 'unmapped',
      },
    ])
    expect(status.programs).toEqual([
      { name: 'Daurah Santri', counts: { MT: 1, ST: 1, BS: 1 } },
      { name: 'Daurah Ramadhan', counts: { TB: 3 } },
      {
        name: 'Pembiasaan Membersihkan Lingkungan Satuan Pendidikan',
        counts: { MT: 1, BS: 1, BD: 1 },
      },
    ])
  })

  it('shows a mapped subject the class does not have as not mapped', async () => {
    const { upload, repository } = setup()
    repository.setting = {
      subjectMapping: { Tafsir: 'Tafsir Al-Quran Salah Ketik' },
      bandDescriptions: {},
      daurahMt: 85,
      daurahSt: 70,
    }

    const status = await upload.execute('class-1', 'user-1', await packageFor())

    expect(status.subjects[0]).toEqual({
      persisName: 'Tafsir',
      sourceSubject: 'Tafsir Al-Quran Salah Ketik',
      teacher: null,
      scored: 0,
      total: 3,
      state: 'unmapped',
    })
  })

  it('rejects a package made for another class', async () => {
    const { upload, repository } = setup()

    await expect(
      upload.execute(
        'class-1',
        'user-1',
        await packageFor({ className: 'VII-B' }),
      ),
    ).rejects.toThrow(BadRequestException)
    expect(repository.packages.size).toBe(0)
  })

  it('rejects a package made for another semester', async () => {
    const { upload } = setup()

    await expect(
      upload.execute(
        'class-1',
        'user-1',
        await packageFor({ semester: 'Genap' }),
      ),
    ).rejects.toThrow(/Genap/)
  })

  it('lists the students that differ when the roster changed', async () => {
    const { upload, repository } = setup()

    await expect(
      upload.execute(
        'class-1',
        'user-1',
        await packageFor({ nis: ['0012', '0045', '0099'] }),
      ),
    ).rejects.toThrow(/0099.*0078|0078.*0099/)
    expect(repository.packages.size).toBe(0)
  })
})

describe('GetPersisClassStatusUseCase', () => {
  it('reports no package before one is uploaded', async () => {
    const { status } = setup()

    const result = await status.execute('class-1', 'user-1')

    expect(result.package).toBeNull()
    expect(result.subjects).toEqual([])
  })
})

describe('DownloadFilledPersisPackageUseCase', () => {
  it('fills the subjects with scores, leaves the rest out and fills Daurah Santri', async () => {
    const { upload, download } = setup()
    await upload.execute('class-1', 'user-1', await packageFor())

    const result = await download.execute('class-1', 'user-1')
    const zip = await JSZip.loadAsync(result.bytes)
    const names = Object.keys(zip.files).filter((name) => !name.endsWith('/'))

    expect(result.fileName).toBe('Rapor_Digital_PKT-FIXTURE1_VII-A.zip')
    expect(names.sort()).toEqual([
      'Mapel/01_MTS_TAFSIR.xlsx',
      'Mapel/02_MTS_TAHSIN.xlsx',
      'Program Unggulan/Program_Unggulan_VII_A.xlsx',
      'RINGKASAN.txt',
    ])
    const tafsir = await zip
      .file('Mapel/01_MTS_TAFSIR.xlsx')
      ?.async('nodebuffer')
    if (!tafsir) throw new Error('missing tafsir')
    expect(
      await sheetValues(tafsir, 'Nilai Mapel', ['E2', 'E3', 'E4']),
    ).toEqual([72, 0, null])
    expect(await sheetValues(tafsir, 'Deskripsi Mapel', ['B10'])).toEqual([
      'Asep Hidayat, S.Pd.I',
    ])
    expect(await sheetValues(tafsir, 'Acuan Nilai', ['D9'])).toEqual([
      'Memahami materi Tafsir dengan baik.',
    ])
    const program = await zip
      .file('Program Unggulan/Program_Unggulan_VII_A.xlsx')
      ?.async('nodebuffer')
    if (!program) throw new Error('missing program')
    expect(await sheetValues(program, 'PU01', ['G2', 'G3', 'G4'])).toEqual([
      'MT',
      'ST',
      'BS',
    ])
    expect(await sheetValues(program, 'PU02', ['G2'])).toEqual(['TB'])
    expect(await sheetValues(program, 'PU03', ['G2', 'G3', 'G4'])).toEqual([
      'MT',
      'BS',
      'BD',
    ])
    const summary = await zip.file('RINGKASAN.txt')?.async('string')
    expect(summary).toContain('Hadis Adab')
  })

  it('needs an uploaded package', async () => {
    const { download } = setup()

    await expect(download.execute('class-1', 'user-1')).rejects.toThrow(
      new NotFoundException('Paket kelas ini belum diunggah'),
    )
  })

  it('refuses when the class roster changed after the upload', async () => {
    const { upload, download, source } = setup()
    await upload.execute('class-1', 'user-1', await packageFor())
    source.data = persisClassData(students.slice(0, 2))

    await expect(download.execute('class-1', 'user-1')).rejects.toThrow(/0078/)
  })
})

describe('DownloadPersisRosterUseCase', () => {
  it('names the file after the class and keeps the report order', async () => {
    const { roster } = setup()

    const result = await roster.execute('class-1', 'user-1')

    expect(result.fileName).toBe('Daftar_Santri_VII-A.xlsx')
    expect(
      await sheetValues(result.bytes, 'Roster Santri', ['A2', 'B4']),
    ).toEqual(['0012', 'Santri Tiga'])
  })
})
