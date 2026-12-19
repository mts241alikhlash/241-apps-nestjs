import {
  IRaporDigitalRepository,
  type NewRaporDigitalPackage,
  type RaporDigitalPackageRecord,
  type RaporDigitalSettingEntity,
} from '../domain/rapor-digital.repository.js'

export class InMemoryRaporDigitalRepository extends IRaporDigitalRepository {
  setting: RaporDigitalSettingEntity | null = null
  readonly packages = new Map<string, RaporDigitalPackageRecord>()

  getSetting(): Promise<RaporDigitalSettingEntity | null> {
    return Promise.resolve(this.setting)
  }

  replaceSetting(
    input: RaporDigitalSettingEntity,
  ): Promise<RaporDigitalSettingEntity> {
    this.setting = structuredClone(input)
    return Promise.resolve(structuredClone(input))
  }

  findPackage(
    classroomId: string,
    semesterId: string,
  ): Promise<RaporDigitalPackageRecord | null> {
    return Promise.resolve(
      this.packages.get(`${classroomId}:${semesterId}`) ?? null,
    )
  }

  savePackage(
    input: NewRaporDigitalPackage,
  ): Promise<RaporDigitalPackageRecord> {
    const record = { ...input, uploadedAt: new Date('2026-12-17T08:00:00Z') }
    this.packages.set(`${input.classroomId}:${input.semesterId}`, record)
    return Promise.resolve(record)
  }
}
