import { ApiProperty } from '@nestjs/swagger'
import { Type } from 'class-transformer'
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsInt,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator'
import type {
  PersisClassStatus,
  PersisProgramStatus,
  PersisSubjectState,
  PersisSubjectStatus,
} from '../../application/persis-class-status.js'
import {
  PERSIS_BAND_COUNT,
  PERSIS_MTS_SUBJECT_NAMES,
  defaultBandDescriptions,
} from '../../domain/persis-rules.js'
import type { RaporDigitalSettingEntity } from '../../domain/rapor-digital.repository.js'

export class SubjectMappingEntryDto {
  @ApiProperty({ description: 'Subject name in the PERSIS curriculum' })
  @IsString()
  @MaxLength(120)
  persisName!: string

  @ApiProperty({
    type: String,
    nullable: true,
    description: 'App subject name the score comes from, or null when unused',
  })
  @ValidateIf((_, value) => value !== null)
  @IsString()
  @MaxLength(120)
  appSubject!: string | null
}

export class BandDescriptionsEntryDto {
  @ApiProperty({ description: 'Subject name in the PERSIS curriculum' })
  @IsString()
  @MaxLength(120)
  persisName!: string

  @ApiProperty({
    type: [String],
    description: 'One sentence per score band, lowest band first',
  })
  @IsArray()
  @ArrayMinSize(PERSIS_BAND_COUNT)
  @ArrayMaxSize(PERSIS_BAND_COUNT)
  @IsString({ each: true })
  @MaxLength(500, { each: true })
  descriptions!: string[]
}

export class ReplaceRaporDigitalSettingDto {
  @ApiProperty({ type: [SubjectMappingEntryDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SubjectMappingEntryDto)
  subjectMapping!: SubjectMappingEntryDto[]

  @ApiProperty({ type: [BandDescriptionsEntryDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => BandDescriptionsEntryDto)
  bandDescriptions!: BandDescriptionsEntryDto[]

  @ApiProperty({ description: 'Lowest tahfiz score for MT in Daurah Santri' })
  @IsInt()
  @Min(0)
  @Max(100)
  daurahMt!: number

  @ApiProperty({ description: 'Lowest tahfiz score for ST in Daurah Santri' })
  @IsInt()
  @Min(0)
  @Max(100)
  daurahSt!: number
}

export class RaporDigitalSettingResponseDto {
  @ApiProperty({ type: [SubjectMappingEntryDto] })
  subjectMapping!: SubjectMappingEntryDto[]

  @ApiProperty({ type: [BandDescriptionsEntryDto] })
  bandDescriptions!: BandDescriptionsEntryDto[]

  @ApiProperty()
  daurahMt!: number

  @ApiProperty()
  daurahSt!: number

  static fromDomain(
    setting: RaporDigitalSettingEntity,
  ): RaporDigitalSettingResponseDto {
    const dto = new RaporDigitalSettingResponseDto()
    const names = [
      ...PERSIS_MTS_SUBJECT_NAMES,
      ...Object.keys(setting.subjectMapping).filter(
        (name) => !PERSIS_MTS_SUBJECT_NAMES.includes(name),
      ),
    ]
    dto.subjectMapping = names.map((persisName) => ({
      persisName,
      appSubject: setting.subjectMapping[persisName] ?? null,
    }))
    dto.bandDescriptions = names.map((persisName) => ({
      persisName,
      descriptions:
        setting.bandDescriptions[persisName] ??
        defaultBandDescriptions(persisName),
    }))
    dto.daurahMt = setting.daurahMt
    dto.daurahSt = setting.daurahSt
    return dto
  }
}

export function toSettingEntity(
  dto: ReplaceRaporDigitalSettingDto,
): RaporDigitalSettingEntity {
  return {
    subjectMapping: Object.fromEntries(
      dto.subjectMapping.map((entry) => [entry.persisName, entry.appSubject]),
    ),
    bandDescriptions: Object.fromEntries(
      dto.bandDescriptions.map((entry) => [
        entry.persisName,
        [...entry.descriptions],
      ]),
    ),
    daurahMt: dto.daurahMt,
    daurahSt: dto.daurahSt,
  }
}

const SUBJECT_STATES: PersisSubjectState[] = ['ready', 'incomplete', 'unmapped']

export class PersisSubjectStatusDto {
  @ApiProperty()
  persisName!: string

  @ApiProperty({ type: String, nullable: true })
  sourceSubject!: string | null

  @ApiProperty({ type: String, nullable: true })
  teacher!: string | null

  @ApiProperty()
  scored!: number

  @ApiProperty()
  total!: number

  @ApiProperty({ enum: SUBJECT_STATES })
  state!: PersisSubjectState

  static fromDomain(status: PersisSubjectStatus): PersisSubjectStatusDto {
    return Object.assign(new PersisSubjectStatusDto(), status)
  }
}

export class PersisProgramStatusDto {
  @ApiProperty()
  name!: string

  @ApiProperty({
    type: 'object',
    additionalProperties: { type: 'number' },
    description: 'Students per category (BS, ST, MT, BD, TB)',
  })
  counts!: Record<string, number>

  static fromDomain(status: PersisProgramStatus): PersisProgramStatusDto {
    const dto = new PersisProgramStatusDto()
    dto.name = status.name
    dto.counts = { ...status.counts }
    return dto
  }
}

export class PersisPackageInfoDto {
  @ApiProperty()
  packageCode!: string

  @ApiProperty({ format: 'date-time' })
  uploadedAt!: string
}

export class PersisClassStatusResponseDto {
  @ApiProperty({ type: PersisPackageInfoDto, nullable: true })
  package!: PersisPackageInfoDto | null

  @ApiProperty({ type: [PersisSubjectStatusDto] })
  subjects!: PersisSubjectStatusDto[]

  @ApiProperty({ type: [PersisProgramStatusDto] })
  programs!: PersisProgramStatusDto[]

  static fromDomain(status: PersisClassStatus): PersisClassStatusResponseDto {
    const dto = new PersisClassStatusResponseDto()
    dto.package = status.package ? { ...status.package } : null
    dto.subjects = status.subjects.map((subject) =>
      PersisSubjectStatusDto.fromDomain(subject),
    )
    dto.programs = status.programs.map((program) =>
      PersisProgramStatusDto.fromDomain(program),
    )
    return dto
  }
}
