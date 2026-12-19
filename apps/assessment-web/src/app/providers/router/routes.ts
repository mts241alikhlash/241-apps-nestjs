import type { RouteRecordRaw } from 'vue-router'
import { ssoAuthRoutes } from '@mts241alikhlash/platform/auth'
import { assessmentItemRoutes } from '@/features/assessment/assessment-item'
import { assessmentWeightRoutes } from '@/features/assessment/assessment-weight'
import { examScoreRoutes } from '@/features/exam-score'
import { attendanceRoutes } from '@/features/assessment/attendance'
import { myDashboardRoutes } from '@/features/assessment/my-dashboard'
import { cocurricularRoutes } from '@/features/assessment/cocurricular/routes'
import { extracurricularRoutes } from '@/features/assessment/extracurricular/routes'
import { finalScoreRoutes } from '@/features/assessment/final-score/routes'
import { homeroomRoutes } from '@/features/assessment/homeroom/routes'
import { raporFormatRoutes } from '@/features/assessment/rapor-format/routes'
import { raporRoutes } from '@/features/assessment/rapor/routes'
import { rdmRoutes } from '@/features/assessment/rdm'
import { raporDigitalRoutes } from '@/features/assessment/rapor-digital'
import { studentScoreRoutes } from '@/features/assessment/student-score'
import { teachingRoutes } from '@/features/assessment/teaching'
import { profileRoutes } from '@mts241alikhlash/platform/profile'

export const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/dashboard',
  },
  ...ssoAuthRoutes,
  {
    path: '/',
    component: () => import('@/layouts/AppLayout.vue'),
    children: [
      ...myDashboardRoutes,
      ...teachingRoutes,
      ...assessmentItemRoutes,
      ...assessmentWeightRoutes,
      ...studentScoreRoutes,
      ...examScoreRoutes,
      ...raporRoutes,
      ...finalScoreRoutes,
      ...extracurricularRoutes,
      ...cocurricularRoutes,
      ...homeroomRoutes,
      ...raporFormatRoutes,
      ...rdmRoutes,
      ...raporDigitalRoutes,
      ...attendanceRoutes,
      ...profileRoutes,
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/layouts/NotFoundPage.vue'),
    meta: { title: 'Halaman Tidak Ditemukan' },
  },
]
