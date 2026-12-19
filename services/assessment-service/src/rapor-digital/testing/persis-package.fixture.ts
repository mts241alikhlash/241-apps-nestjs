import ExcelJS from 'exceljs'
import JSZip from 'jszip'

export interface PersisFixtureStudent {
  nis: string
  name: string
}

export interface PersisFixtureSubject {
  code: string
  name: string
}

export interface PersisFixtureOptions {
  className: string
  academicYear: string
  semester: string
  students: PersisFixtureStudent[]
  subjects?: PersisFixtureSubject[]
  templateVersion?: number
}

const DEFAULT_SUBJECTS: PersisFixtureSubject[] = [
  { code: 'MTS-TAFSIR', name: 'Tafsir' },
  { code: 'MTS-TAHSIN', name: 'Tahsin dan Tahfiz' },
]

const PROGRAMS = [
  { code: 'PU01', name: 'Daurah Santri', applicable: true },
  { code: 'PU02', name: 'Daurah Ramadhan', applicable: true },
  {
    code: 'PU03',
    name: 'Pembiasaan Membersihkan Lingkungan Satuan Pendidikan',
    applicable: true,
  },
  { code: 'PU06', name: 'Program Latihan Khidmat Jamiyyah', applicable: false },
]

const BANDS: [number, number, string][] = [
  [0, 59, 'Tidak Memahami'],
  [60, 69, 'Kurang Memahami'],
  [70, 79, 'Cukup Memahami'],
  [80, 90, 'Memahami'],
  [91, 100, 'Sangat Memahami'],
]

const YELLOW: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FFFFF2CC' },
}

async function toBuffer(workbook: ExcelJS.Workbook): Promise<Buffer> {
  return Buffer.from(await workbook.xlsx.writeBuffer())
}

async function subjectWorkbook(
  subject: PersisFixtureSubject,
  options: PersisFixtureOptions,
  packageCode: string,
): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook()
  const description = workbook.addWorksheet('Deskripsi Mapel')
  description.getCell('A7').value = 'Mata Pelajaran'
  description.getCell('B7').value = subject.name
  description.getCell('E7').value = 'Kode Mapel'
  description.getCell('F7').value = subject.code
  description.getCell('E6').value = 'Kelas'
  description.getCell('F6').value = options.className
  description.getCell('A9').value = 'Kode Paket'
  description.getCell('B9').value = packageCode
  description.getCell('A10').value = 'Nama Guru'
  description.getCell('B10').fill = YELLOW
  description.getCell('B10').protection = { locked: false }
  await description.protect('', {})

  const bands = workbook.addWorksheet('Acuan Nilai')
  bands.getCell('A5').value = 'Nilai Minimum'
  bands.getCell('D5').value = 'Deskripsi Rapor (isi satu kali per rentang)'
  BANDS.forEach(([min, max, predicate], index) => {
    const row = 6 + index
    bands.getCell(`A${row}`).value = min
    bands.getCell(`B${row}`).value = max
    bands.getCell(`C${row}`).value = predicate
    bands.getCell(`D${row}`).fill = YELLOW
    bands.getCell(`D${row}`).protection = { locked: false }
  })
  await bands.protect('', {})

  const scores = workbook.addWorksheet('Nilai Mapel')
  scores.getRow(1).values = [
    'No.',
    'Kode Santri',
    'NIS',
    'Nama Santri',
    'Nilai Akhir',
  ]
  options.students.forEach((student, index) => {
    const row = index + 2
    scores.getCell(`A${row}`).value = index + 1
    scores.getCell(`B${row}`).value = `S-FIX${String(index).padStart(4, '0')}`
    scores.getCell(`C${row}`).value = student.nis
    scores.getCell(`D${row}`).value = student.name
    scores.getCell(`E${row}`).fill = YELLOW
    scores.getCell(`E${row}`).protection = { locked: false }
    scores.getCell(`F${row}`).value = { formula: `IF(E${row}="","",E${row})` }
  })
  await scores.protect('', {})
  return toBuffer(workbook)
}

async function programWorkbook(options: PersisFixtureOptions): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook()
  workbook.addWorksheet('Deskripsi Program').getCell('A9').value =
    'Jumlah Program'
  workbook.addWorksheet('Acuan Kategori').getCell('A1').value = 'Acuan'
  for (const program of PROGRAMS) {
    const sheet = workbook.addWorksheet(
      `${program.code} ${program.name}`.slice(0, 31),
    )
    sheet.getRow(1).values = [
      'No.',
      'Kode Santri',
      'NIS',
      'Nama Santri',
      'Kode Program',
      'Nama Program Unggulan',
      'Kategori',
    ]
    options.students.forEach((student, index) => {
      const row = index + 2
      sheet.getCell(`A${row}`).value = index + 1
      sheet.getCell(`C${row}`).value = student.nis
      sheet.getCell(`D${row}`).value = student.name
      sheet.getCell(`E${row}`).value = program.code
      sheet.getCell(`F${row}`).value = program.name
      if (!program.applicable) sheet.getCell(`G${row}`).value = 'TB'
      sheet.getCell(`G${row}`).fill = YELLOW
      sheet.getCell(`G${row}`).protection = { locked: false }
    })
    await sheet.protect('', {})
  }
  return toBuffer(workbook)
}

export async function buildPersisPackageFixture(
  options: PersisFixtureOptions,
): Promise<Buffer> {
  const subjects = options.subjects ?? DEFAULT_SUBJECTS
  const packageCode = 'PKT-FIXTURE1'
  const zip = new JSZip()
  zip.file(
    'manifest.json',
    JSON.stringify({
      manifest: {
        packageCode,
        className: options.className,
        academicYear: options.academicYear,
        semester: options.semester,
        templateVersion: options.templateVersion ?? 3,
        studentCount: options.students.length,
        subjects: subjects.map((subject) => ({
          ...subject,
          group: 'A',
          version: 1,
        })),
        programs: PROGRAMS.map((program) => ({
          ...program,
          required: true,
          version: 1,
        })),
      },
      signature: 'fixture-signature',
    }),
  )
  zip.file('Kode Paket (Token).txt', `Kode Paket : ${packageCode}`)
  for (const [index, subject] of subjects.entries()) {
    const file = `Mapel/${String(index + 1).padStart(2, '0')}_${subject.code.replaceAll('-', '_')}.xlsx`
    zip.file(file, await subjectWorkbook(subject, options, packageCode))
  }
  zip.file(
    `Program Unggulan/Program_Unggulan_${options.className.replace(/[^A-Za-z0-9]+/g, '_')}.xlsx`,
    await programWorkbook(options),
  )
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' })
}
