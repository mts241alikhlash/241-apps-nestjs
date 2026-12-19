import { Injectable, NotFoundException } from '@nestjs/common'
import JSZip from 'jszip'
import { defaultBandDescriptions, sameName } from '../../domain/persis-rules.js'
import { IRaporDigitalRepository } from '../../domain/rapor-digital.repository.js'
import { readPersisPackage } from '../../infrastructure/persis-package.js'
import {
  fillProgramWorkbook,
  fillSubjectWorkbook,
} from '../../infrastructure/persis-workbook-filler.js'
import { IPersisClassSource, subjectKey } from '../persis-class-source.js'
import {
  assertPackageMatchesClass,
  programCategories,
  subjectStatuses,
} from '../persis-class-status.js'
import {
  fileSafe,
  type PersisDownload,
} from './download-persis-roster.use-case.js'
import { GetRaporDigitalSettingUseCase } from './get-rapor-digital-setting.use-case.js'

const STATE_LABEL = {
  ready: 'lengkap',
  incomplete: 'belum lengkap',
  unmapped: 'tidak dipetakan',
} as const

@Injectable()
export class DownloadFilledPersisPackageUseCase {
  constructor(
    private readonly repository: IRaporDigitalRepository,
    private readonly source: IPersisClassSource,
    private readonly settings: GetRaporDigitalSettingUseCase,
  ) {}

  async execute(classroomId: string, userId: string): Promise<PersisDownload> {
    const data = await this.source.load(classroomId, userId)
    const record = await this.repository.findPackage(
      classroomId,
      data.semesterId,
    )
    if (!record) throw new NotFoundException('Paket kelas ini belum diunggah')
    const pkg = await readPersisPackage(record.archive)
    assertPackageMatchesClass(pkg, data)
    const setting = await this.settings.execute()
    const statuses = subjectStatuses(pkg, data, setting)

    const out = new JSZip()
    const summary = [
      `Paket ${pkg.packageCode} kelas ${data.classCode} semester ${data.semesterName} ${data.academicYear}`,
      '',
    ]
    for (const subject of pkg.subjects) {
      const status = statuses.find((item) => item.persisName === subject.name)
      const file = pkg.subjectFiles.get(subject.code)
      if (!status || !file) continue
      summary.push(
        `${subject.name}: ${STATE_LABEL[status.state]} (${status.scored}/${status.total})${status.scored === 0 ? ', tidak disertakan' : ''}`,
      )
      if (!status.sourceSubject || status.scored === 0) continue
      const key = subjectKey(status.sourceSubject)
      const scores = new Map(
        data.students.flatMap((student) => {
          const score = student.scores.get(key)
          return score === undefined ? [] : [[student.nis, score] as const]
        }),
      )
      const descriptionKey = Object.keys(setting.bandDescriptions).find(
        (name) => sameName(name, subject.name),
      )
      out.file(
        file.path,
        await fillSubjectWorkbook(file.bytes, {
          teacher: status.teacher ?? '',
          descriptions:
            (descriptionKey && setting.bandDescriptions[descriptionKey]) ||
            defaultBandDescriptions(subject.name),
          scores,
        }),
      )
    }
    out.file(
      pkg.programFile.path,
      await fillProgramWorkbook(
        pkg.programFile.bytes,
        programCategories(pkg, data, setting),
      ),
    )
    out.file('RINGKASAN.txt', `${summary.join('\r\n')}\r\n`)

    return {
      fileName: `Rapor_Digital_${fileSafe(pkg.packageCode)}_${fileSafe(data.classCode)}.zip`,
      bytes: await out.generateAsync({
        type: 'nodebuffer',
        compression: 'DEFLATE',
      }),
    }
  }
}
