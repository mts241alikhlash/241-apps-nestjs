import { Module } from '@nestjs/common'
import { RaporFormatModule } from '../rapor-format/rapor-format.module.js'
import {
  IPersisClassSource,
  RaporPersisClassSource,
} from './application/persis-class-source.js'
import { DownloadFilledPersisPackageUseCase } from './application/use-cases/download-filled-persis-package.use-case.js'
import { DownloadPersisRosterUseCase } from './application/use-cases/download-persis-roster.use-case.js'
import { GetPersisClassStatusUseCase } from './application/use-cases/get-persis-class-status.use-case.js'
import { GetRaporDigitalSettingUseCase } from './application/use-cases/get-rapor-digital-setting.use-case.js'
import { ReplaceRaporDigitalSettingUseCase } from './application/use-cases/replace-rapor-digital-setting.use-case.js'
import { UploadPersisPackageUseCase } from './application/use-cases/upload-persis-package.use-case.js'
import { IRaporDigitalRepository } from './domain/rapor-digital.repository.js'
import { PrismaRaporDigitalRepository } from './infrastructure/prisma-rapor-digital.repository.js'
import { RaporDigitalController } from './presentation/http/rapor-digital.controller.js'

@Module({
  imports: [RaporFormatModule],
  controllers: [RaporDigitalController],
  providers: [
    {
      provide: IRaporDigitalRepository,
      useClass: PrismaRaporDigitalRepository,
    },
    { provide: IPersisClassSource, useClass: RaporPersisClassSource },
    GetRaporDigitalSettingUseCase,
    ReplaceRaporDigitalSettingUseCase,
    DownloadPersisRosterUseCase,
    UploadPersisPackageUseCase,
    GetPersisClassStatusUseCase,
    DownloadFilledPersisPackageUseCase,
  ],
})
export class RaporDigitalModule {}
