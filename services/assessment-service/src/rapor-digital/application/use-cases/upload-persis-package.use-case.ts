import { Injectable } from '@nestjs/common'
import { IRaporDigitalRepository } from '../../domain/rapor-digital.repository.js'
import { readPersisPackage } from '../../infrastructure/persis-package.js'
import { IPersisClassSource } from '../persis-class-source.js'
import {
  assertPackageMatchesClass,
  buildClassStatus,
  type PersisClassStatus,
} from '../persis-class-status.js'
import { GetRaporDigitalSettingUseCase } from './get-rapor-digital-setting.use-case.js'

@Injectable()
export class UploadPersisPackageUseCase {
  constructor(
    private readonly repository: IRaporDigitalRepository,
    private readonly source: IPersisClassSource,
    private readonly settings: GetRaporDigitalSettingUseCase,
  ) {}

  async execute(
    classroomId: string,
    userId: string,
    zip: Buffer,
  ): Promise<PersisClassStatus> {
    const pkg = await readPersisPackage(zip)
    const data = await this.source.load(classroomId, userId)
    assertPackageMatchesClass(pkg, data)
    const record = await this.repository.savePackage({
      classroomId,
      semesterId: data.semesterId,
      packageCode: pkg.packageCode,
      archive: zip,
      uploadedByUserId: userId,
    })
    return buildClassStatus(record, pkg, data, await this.settings.execute())
  }
}
