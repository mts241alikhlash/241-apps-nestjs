import { Injectable } from '@nestjs/common'
import { buildPersisRoster } from '../../infrastructure/persis-roster.js'
import { IPersisClassSource } from '../persis-class-source.js'

export interface PersisDownload {
  fileName: string
  bytes: Buffer
}

export const fileSafe = (text: string) => text.replace(/[^A-Za-z0-9-]+/g, '_')

@Injectable()
export class DownloadPersisRosterUseCase {
  constructor(private readonly source: IPersisClassSource) {}

  async execute(classroomId: string, userId: string): Promise<PersisDownload> {
    const data = await this.source.load(classroomId, userId)
    return {
      fileName: `Daftar_Santri_${fileSafe(data.classCode)}.xlsx`,
      bytes: await buildPersisRoster(
        data.students.map(({ nis, name }) => ({ nis, name })),
      ),
    }
  }
}
