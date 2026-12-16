import { RequirePermissions } from '@mts241alikhlash/nest-core/access-control'
import { JwtAuthGuard } from '@mts241alikhlash/nest-core/auth'
import { CurrentUser } from '@mts241alikhlash/nest-core/decorators'
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Put,
  Res,
  StreamableFile,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger'
import type { Response } from 'express'
import { DownloadFilledPersisPackageUseCase } from '../../application/use-cases/download-filled-persis-package.use-case.js'
import {
  DownloadPersisRosterUseCase,
  type PersisDownload,
} from '../../application/use-cases/download-persis-roster.use-case.js'
import { GetPersisClassStatusUseCase } from '../../application/use-cases/get-persis-class-status.use-case.js'
import { GetRaporDigitalSettingUseCase } from '../../application/use-cases/get-rapor-digital-setting.use-case.js'
import { ReplaceRaporDigitalSettingUseCase } from '../../application/use-cases/replace-rapor-digital-setting.use-case.js'
import { UploadPersisPackageUseCase } from '../../application/use-cases/upload-persis-package.use-case.js'
import { contentDisposition } from '../../../rdm/presentation/http/content-disposition.js'
import { RDM_XLSX_MIME } from '../../../rdm/constants/rdm.constants.js'
import {
  PersisClassStatusResponseDto,
  RaporDigitalSettingResponseDto,
  ReplaceRaporDigitalSettingDto,
  toSettingEntity,
} from './rapor-digital.dto.js'

export const RAPOR_DIGITAL_PERMISSION = 'rapor-digital.manage'
export const PERSIS_MAX_UPLOAD_BYTES = 5 * 1024 * 1024
const ZIP_MIMES = new Set([
  'application/zip',
  'application/x-zip-compressed',
  'application/octet-stream',
])

export interface UploadedZip {
  originalname: string
  mimetype: string
  size: number
  buffer: Buffer
}

interface Caller {
  id: string
}

function assertZipUpload(
  file: UploadedZip | undefined,
): asserts file is UploadedZip {
  if (!file) throw new BadRequestException('File paket wajib dilampirkan')
  if (
    !file.originalname.toLowerCase().endsWith('.zip') ||
    !ZIP_MIMES.has(file.mimetype)
  ) {
    throw new BadRequestException('File harus berformat .zip')
  }
  if (file.size > PERSIS_MAX_UPLOAD_BYTES) {
    throw new BadRequestException('Ukuran file maksimal 5 MB')
  }
}

function sendFile(
  res: Pick<Response, 'set'>,
  file: PersisDownload,
  contentType: string,
): StreamableFile {
  res.set({
    'Content-Type': contentType,
    'Content-Disposition': contentDisposition('attachment', file.fileName),
  })
  return new StreamableFile(file.bytes)
}

@ApiTags('Rapor Digital PERSIS')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('rapor-digital')
export class RaporDigitalController {
  constructor(
    private readonly getSettingUseCase: GetRaporDigitalSettingUseCase,
    private readonly replaceSettingUseCase: ReplaceRaporDigitalSettingUseCase,
    private readonly roster: DownloadPersisRosterUseCase,
    private readonly upload: UploadPersisPackageUseCase,
    private readonly status: GetPersisClassStatusUseCase,
    private readonly filled: DownloadFilledPersisPackageUseCase,
  ) {}

  @Get('setting')
  @RequirePermissions(RAPOR_DIGITAL_PERMISSION)
  @ApiOperation({ summary: 'Get the Rapor Digital PERSIS mapping and rules' })
  @ApiResponse({ status: 200, type: RaporDigitalSettingResponseDto })
  async getSetting(): Promise<RaporDigitalSettingResponseDto> {
    return RaporDigitalSettingResponseDto.fromDomain(
      await this.getSettingUseCase.execute(),
    )
  }

  @Put('setting')
  @RequirePermissions(RAPOR_DIGITAL_PERMISSION)
  @ApiOperation({
    summary: 'Replace the Rapor Digital PERSIS mapping and rules',
  })
  @ApiResponse({ status: 200, type: RaporDigitalSettingResponseDto })
  async replaceSetting(
    @Body() dto: ReplaceRaporDigitalSettingDto,
  ): Promise<RaporDigitalSettingResponseDto> {
    return RaporDigitalSettingResponseDto.fromDomain(
      await this.replaceSettingUseCase.execute(toSettingEntity(dto)),
    )
  }

  @Get('classes/:classroomId/roster')
  @RequirePermissions(RAPOR_DIGITAL_PERMISSION)
  @ApiOperation({ summary: 'Download the class roster in the PERSIS format' })
  @ApiResponse({
    status: 200,
    content: {
      [RDM_XLSX_MIME]: { schema: { type: 'string', format: 'binary' } },
    },
  })
  async downloadRoster(
    @CurrentUser() user: Caller,
    @Param('classroomId', ParseUUIDPipe) classroomId: string,
    @Res({ passthrough: true }) res: Pick<Response, 'set'>,
  ): Promise<StreamableFile> {
    return sendFile(
      res,
      await this.roster.execute(classroomId, user.id),
      RDM_XLSX_MIME,
    )
  }

  @Post('classes/:classroomId/package')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions(RAPOR_DIGITAL_PERMISSION)
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: PERSIS_MAX_UPLOAD_BYTES, files: 1 },
    }),
  )
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload the PERSIS package ZIP for a class' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['file'],
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @ApiResponse({ status: 200, type: PersisClassStatusResponseDto })
  async uploadPackage(
    @CurrentUser() user: Caller,
    @Param('classroomId', ParseUUIDPipe) classroomId: string,
    @UploadedFile() file: UploadedZip | undefined,
  ): Promise<PersisClassStatusResponseDto> {
    assertZipUpload(file)
    return PersisClassStatusResponseDto.fromDomain(
      await this.upload.execute(classroomId, user.id, file.buffer),
    )
  }

  @Get('classes/:classroomId/status')
  @RequirePermissions(RAPOR_DIGITAL_PERMISSION)
  @ApiOperation({
    summary: 'Where each PERSIS subject of a class gets its scores',
  })
  @ApiResponse({ status: 200, type: PersisClassStatusResponseDto })
  async classStatus(
    @CurrentUser() user: Caller,
    @Param('classroomId', ParseUUIDPipe) classroomId: string,
  ): Promise<PersisClassStatusResponseDto> {
    return PersisClassStatusResponseDto.fromDomain(
      await this.status.execute(classroomId, user.id),
    )
  }

  @Get('classes/:classroomId/filled')
  @RequirePermissions(RAPOR_DIGITAL_PERMISSION)
  @ApiOperation({ summary: 'Download the class package filled from the app' })
  @ApiResponse({
    status: 200,
    content: {
      'application/zip': { schema: { type: 'string', format: 'binary' } },
    },
  })
  async downloadFilled(
    @CurrentUser() user: Caller,
    @Param('classroomId', ParseUUIDPipe) classroomId: string,
    @Res({ passthrough: true }) res: Pick<Response, 'set'>,
  ): Promise<StreamableFile> {
    return sendFile(
      res,
      await this.filled.execute(classroomId, user.id),
      'application/zip',
    )
  }
}
