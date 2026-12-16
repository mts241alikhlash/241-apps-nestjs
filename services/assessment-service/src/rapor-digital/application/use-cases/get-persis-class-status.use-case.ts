import { Injectable } from '@nestjs/common'
import { IRaporDigitalRepository } from '../../domain/rapor-digital.repository.js'
import { readPersisPackage } from '../../infrastructure/persis-package.js'
import { IPersisClassSource } from '../persis-class-source.js'
import {
  buildClassStatus,
  type PersisClassStatus,
} from '../persis-class-status.js'
import { GetRaporDigitalSettingUseCase } from './get-rapor-digital-setting.use-case.js'

@Injectable()
export class GetPersisClassStatusUseCase {
  constructor(
    private readonly repository: IRaporDigitalRepository,
    private readonly source: IPersisClassSource,
    private readonly settings: GetRaporDigitalSettingUseCase,
  ) {}

  async execute(
    classroomId: string,
    userId: string,
  ): Promise<PersisClassStatus> {
    const data = await this.source.load(classroomId, userId)
    const record = await this.repository.findPackage(
      classroomId,
      data.semesterId,
    )
    const pkg = record ? await readPersisPackage(record.archive) : null
    return buildClassStatus(record, pkg, data, await this.settings.execute())
  }
}
