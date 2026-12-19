import { Injectable } from '@nestjs/common'
import { z } from 'zod'
import { PrismaService } from '../../core/database/prisma.service.js'
import {
  IRaporDigitalRepository,
  type NewRaporDigitalPackage,
  type RaporDigitalPackageRecord,
  type RaporDigitalSettingEntity,
} from '../domain/rapor-digital.repository.js'

const SETTING_ID = 1

const mappingSchema = z.record(z.string(), z.string().nullable())
const descriptionsSchema = z.record(z.string(), z.array(z.string()))

const settingSelect = {
  subjectMapping: true,
  bandDescriptions: true,
  daurahMt: true,
  daurahSt: true,
} as const

function toSetting(row: {
  subjectMapping: unknown
  bandDescriptions: unknown
  daurahMt: number
  daurahSt: number
}): RaporDigitalSettingEntity {
  return {
    subjectMapping: mappingSchema.parse(row.subjectMapping),
    bandDescriptions: descriptionsSchema.parse(row.bandDescriptions),
    daurahMt: row.daurahMt,
    daurahSt: row.daurahSt,
  }
}

function toPackage(row: {
  classroomId: string
  semesterId: string
  packageCode: string
  archive: Uint8Array
  uploadedByUserId: string
  uploadedAt: Date
}): RaporDigitalPackageRecord {
  return { ...row, archive: Buffer.from(row.archive) }
}

@Injectable()
export class PrismaRaporDigitalRepository extends IRaporDigitalRepository {
  constructor(private readonly prisma: PrismaService) {
    super()
  }

  async getSetting(): Promise<RaporDigitalSettingEntity | null> {
    const row = await this.prisma.raporDigitalSetting.findUnique({
      where: { id: SETTING_ID },
      select: settingSelect,
    })
    return row ? toSetting(row) : null
  }

  async replaceSetting(
    input: RaporDigitalSettingEntity,
  ): Promise<RaporDigitalSettingEntity> {
    const data = {
      subjectMapping: input.subjectMapping,
      bandDescriptions: input.bandDescriptions,
      daurahMt: input.daurahMt,
      daurahSt: input.daurahSt,
    }
    const row = await this.prisma.raporDigitalSetting.upsert({
      where: { id: SETTING_ID },
      create: { id: SETTING_ID, ...data },
      update: data,
      select: settingSelect,
    })
    return toSetting(row)
  }

  async findPackage(
    classroomId: string,
    semesterId: string,
  ): Promise<RaporDigitalPackageRecord | null> {
    const row = await this.prisma.raporDigitalPackage.findUnique({
      where: { classroomId_semesterId: { classroomId, semesterId } },
    })
    return row ? toPackage(row) : null
  }

  async savePackage(
    input: NewRaporDigitalPackage,
  ): Promise<RaporDigitalPackageRecord> {
    const data = {
      packageCode: input.packageCode,
      archive: new Uint8Array(input.archive),
      uploadedByUserId: input.uploadedByUserId,
      uploadedAt: new Date(),
    }
    const row = await this.prisma.raporDigitalPackage.upsert({
      where: {
        classroomId_semesterId: {
          classroomId: input.classroomId,
          semesterId: input.semesterId,
        },
      },
      create: {
        classroomId: input.classroomId,
        semesterId: input.semesterId,
        ...data,
      },
      update: data,
    })
    return toPackage(row)
  }
}
