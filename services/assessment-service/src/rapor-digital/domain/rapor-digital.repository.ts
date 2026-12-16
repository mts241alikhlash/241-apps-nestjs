export interface RaporDigitalSettingEntity {
  subjectMapping: Record<string, string | null>
  bandDescriptions: Record<string, string[]>
  daurahMt: number
  daurahSt: number
}

export interface RaporDigitalPackageRecord {
  classroomId: string
  semesterId: string
  packageCode: string
  archive: Buffer
  uploadedByUserId: string
  uploadedAt: Date
}

export type NewRaporDigitalPackage = Omit<
  RaporDigitalPackageRecord,
  'uploadedAt'
>

export abstract class IRaporDigitalRepository {
  abstract getSetting(): Promise<RaporDigitalSettingEntity | null>

  abstract replaceSetting(
    input: RaporDigitalSettingEntity,
  ): Promise<RaporDigitalSettingEntity>

  abstract findPackage(
    classroomId: string,
    semesterId: string,
  ): Promise<RaporDigitalPackageRecord | null>

  abstract savePackage(
    input: NewRaporDigitalPackage,
  ): Promise<RaporDigitalPackageRecord>
}
