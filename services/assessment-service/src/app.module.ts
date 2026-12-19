import { Module } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core'
import { ScheduleModule } from '@nestjs/schedule'
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler'
import { LoggerModule } from 'nestjs-pino'
import { AppConfigModule } from '@mts241alikhlash/nest-core/config'
import { envSchema } from './core/config/env.validation.js'
import { PrismaService } from './core/database/prisma.service.js'
import { PrismaModule } from './core/database/prisma.module.js'
import { AppCacheModule } from '@mts241alikhlash/nest-core/cache'
import { HttpExceptionFilter } from '@mts241alikhlash/nest-core/filters'
import { HealthModule } from '@mts241alikhlash/nest-core/health'
import { ResponseInterceptor } from '@mts241alikhlash/nest-core/interceptors'
import { pinoLoggerConfig } from '@mts241alikhlash/nest-core/logger'
import { IdentityModule } from '@mts241alikhlash/nest-core/identity'
import { ServiceClientModule } from '@mts241alikhlash/nest-core/service-client'
import { ProfileLookupModule } from './platform/profile-lookup/profile-lookup.module.js'
import { AuthModule } from '@mts241alikhlash/nest-core/auth'
import { PermissionModule } from '@mts241alikhlash/nest-core/access-control'
import { EmployeeIdentityModule } from './platform/employee-identity/employee-identity.module.js'
import { StudentIdentityModule } from './platform/student-identity/student-identity.module.js'
import { JwtAuthGuard } from '@mts241alikhlash/nest-core/auth'
import { PermissionGuard } from '@mts241alikhlash/nest-core/access-control'
import { PresenceLookupModule } from './platform/presence-lookup/presence-lookup.module.js'
import { ExamScoreModule } from './exam-score/exam-score.module.js'
import { CocurricularModule } from './cocurricular/cocurricular.module.js'
import { ExtracurricularModule } from './extracurricular/extracurricular.module.js'
import { AssessmentModule } from './assessment/assessment.module.js'
import { AttendanceModule } from './attendance/attendance.module.js'
import { ReportCardModule } from './report-card/report-card.module.js'
import { MyDashboardModule } from './my-dashboard/my-dashboard.module.js'
import { AcademicLookupModule } from './platform/academic-lookup/academic-lookup.module.js'
import { EnrollmentLookupModule } from './platform/enrollment-lookup/enrollment-lookup.module.js'
import { RdmModule } from './rdm/rdm.module.js'
import { HomeroomModule } from './homeroom/homeroom.module.js'
import { StudentBiodataModule } from './platform/student-biodata/student-biodata.module.js'
import { RaporFormatModule } from './rapor-format/rapor-format.module.js'
import { RaporDigitalModule } from './rapor-digital/rapor-digital.module.js'
import { ClassroomLockModule } from './shared/classroom-lock/classroom-lock.module.js'

@Module({
  imports: [
    AppConfigModule.forRoot(envSchema),
    ServiceClientModule,
    AcademicLookupModule,
    EnrollmentLookupModule,
    StudentBiodataModule,
    PresenceLookupModule,
    PrismaModule,
    ClassroomLockModule,
    LoggerModule.forRoot(pinoLoggerConfig),
    ScheduleModule.forRoot(),
    AppCacheModule,
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => [
        {
          name: 'default',
          ttl: configService.get<number>('THROTTLE_TTL', 60000),
          limit: configService.get<number>('THROTTLE_LIMIT', 500),
        },
      ],
    }),
    HealthModule.forRoot(PrismaService),
    IdentityModule,
    ProfileLookupModule,
    AuthModule,
    PermissionModule,
    EmployeeIdentityModule,
    StudentIdentityModule,
    AssessmentModule,
    ExamScoreModule,
    ExtracurricularModule,
    CocurricularModule,
    AttendanceModule,
    ReportCardModule,
    MyDashboardModule,
    RdmModule,
    HomeroomModule,
    RaporFormatModule,
    RaporDigitalModule,
  ],
  controllers: [],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: PermissionGuard },
    { provide: APP_FILTER, useClass: HttpExceptionFilter },
    { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor },
  ],
})
export class AppModule {}
