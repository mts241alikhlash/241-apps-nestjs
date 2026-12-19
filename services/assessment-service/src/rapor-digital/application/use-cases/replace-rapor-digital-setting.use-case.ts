import { BadRequestException, Injectable } from '@nestjs/common'
import { PERSIS_BAND_COUNT } from '../../domain/persis-rules.js'
import {
  IRaporDigitalRepository,
  type RaporDigitalSettingEntity,
} from '../../domain/rapor-digital.repository.js'

const isScore = (value: number) =>
  Number.isInteger(value) && value >= 0 && value <= 100

@Injectable()
export class ReplaceRaporDigitalSettingUseCase {
  constructor(private readonly repository: IRaporDigitalRepository) {}

  async execute(
    input: RaporDigitalSettingEntity,
  ): Promise<RaporDigitalSettingEntity> {
    const descriptionsValid = Object.values(input.bandDescriptions).every(
      (texts) =>
        texts.length === PERSIS_BAND_COUNT &&
        texts.every((text) => text.trim().length > 0),
    )
    if (!descriptionsValid) {
      throw new BadRequestException(
        'Setiap rentang nilai wajib punya deskripsi',
      )
    }
    if (
      !isScore(input.daurahMt) ||
      !isScore(input.daurahSt) ||
      input.daurahSt >= input.daurahMt
    ) {
      throw new BadRequestException('Batas Daurah Santri tidak valid')
    }
    return this.repository.replaceSetting({
      subjectMapping: { ...input.subjectMapping },
      bandDescriptions: Object.fromEntries(
        Object.entries(input.bandDescriptions).map(([name, texts]) => [
          name,
          texts.map((text) => text.trim()),
        ]),
      ),
      daurahMt: input.daurahMt,
      daurahSt: input.daurahSt,
    })
  }
}
