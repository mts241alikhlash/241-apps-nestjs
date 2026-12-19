import { Injectable } from '@nestjs/common'
import { DEFAULT_SUBJECT_MAPPING } from '../../domain/persis-rules.js'
import {
  IRaporDigitalRepository,
  type RaporDigitalSettingEntity,
} from '../../domain/rapor-digital.repository.js'

export const DEFAULT_RAPOR_DIGITAL_SETTING: RaporDigitalSettingEntity = {
  subjectMapping: { ...DEFAULT_SUBJECT_MAPPING },
  bandDescriptions: {},
  daurahMt: 85,
  daurahSt: 70,
}

@Injectable()
export class GetRaporDigitalSettingUseCase {
  constructor(private readonly repository: IRaporDigitalRepository) {}

  async execute(): Promise<RaporDigitalSettingEntity> {
    return (
      (await this.repository.getSetting()) ??
      structuredClone(DEFAULT_RAPOR_DIGITAL_SETTING)
    )
  }
}
