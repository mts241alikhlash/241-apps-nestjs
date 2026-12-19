import {
  BookOpenCheck,
  CalendarCheck,
  ClipboardList,
  FileText,
  LayoutDashboard,
  ListChecks,
  Medal,
  Settings,
  Trophy,
  UserRound,
} from '@lucide/vue'

export type {
  SubMenuItem,
  MenuItem,
  MenuSection,
} from '@mts241alikhlash/web-shared/types/menu.types'
import type { MenuSection } from '@mts241alikhlash/web-shared/types/menu.types'

export const menuSections: MenuSection[] = [
  {
    key: 'overview',
    label: 'menu.section.overview',
    items: [
      {
        key: 'dashboard',
        title: 'menu.dashboard',
        url: '/dashboard',
        icon: LayoutDashboard,
      },
    ],
  },
  {
    key: 'assessment',
    label: 'menu.section.assessment',
    items: [
      {
        key: 'teaching-all',
        title: 'menu.teachingAll',
        url: '/teaching',
        icon: BookOpenCheck,
        requiredPermission: 'teaching-assignments.read',
      },
      {
        key: 'assessment-classwork',
        title: 'menu.assessmentClasswork',
        url: '#',
        icon: ListChecks,
        items: [
          {
            title: 'menu.scoreExchange',
            url: '/assessment/score-exchange',
            requiredPermission: 'assessment-items.rdm-push-all',
          },
          {
            title: 'menu.rdmPushAll',
            url: '/assessment/rdm-push',
            requiredPermission: 'assessment-items.rdm-push-all',
          },
        ],
      },
      {
        key: 'exam',
        title: 'menu.exam',
        url: '#',
        icon: Medal,
        items: [
          {
            title: 'menu.examScores',
            url: '/exam-score',
            requiredPermission: 'exam-scores.read-all',
          },
          {
            title: 'menu.scoreExport',
            url: '/exam-score/export',
            requiredPermission: 'assessment-items.rdm-push-all',
          },
        ],
      },
      {
        key: 'extracurricular',
        title: 'menu.extracurricular',
        url: '#',
        icon: Trophy,
        items: [
          {
            title: 'menu.extracurricularScores',
            url: '/extracurricular/scores',
            requiredPermission: 'extracurricular-scores.manage-all',
          },
        ],
      },
      {
        key: 'cocurricular',
        title: 'menu.cocurricular',
        url: '/cocurricular',
        icon: Trophy,
        requiredPermission: 'cocurricular-scores.manage-all',
      },
      {
        key: 'homeroom',
        title: 'menu.homeroom',
        url: '#',
        icon: UserRound,
        items: [
          {
            title: 'menu.homeroomRapor',
            url: '/class-teacher/report-data',
            requiredPermission: 'homeroom-records.read-all',
          },
          {
            title: 'menu.homeroomLegger',
            url: '/class-teacher/ledger',
            requiredPermission: 'homeroom-records.read-all',
          },
        ],
      },
      {
        key: 'rapor',
        title: 'menu.reportCard',
        url: '#',
        icon: FileText,
        items: [
          {
            title: 'menu.reportCardStudents',
            url: '/report-card',
            requiredPermission: 'report-cards.read',
          },
          {
            title: 'menu.printReportCard',
            url: '/report-card/print',
            requiredPermission: 'homeroom-records.read-all',
          },
          {
            title: 'menu.raporDigital',
            url: '/assessment/rapor-digital',
            requiredPermission: 'rapor-digital.manage',
          },
        ],
      },
      {
        key: 'settings',
        title: 'menu.settings',
        url: '#',
        icon: Settings,
        items: [
          {
            title: 'menu.raporFormatSettings',
            url: '/settings/report-card',
            requiredPermission: 'report-cards.update',
          },
          {
            title: 'menu.rdmSettings',
            url: '/settings/rdm',
            requiredPermission: 'assessment-settings.read',
          },
          {
            title: 'menu.raporDigitalSetting',
            url: '/settings/rapor-digital',
            requiredPermission: 'rapor-digital.manage',
          },
        ],
      },
    ],
  },
  {
    key: 'attendance',
    label: 'menu.section.attendance',
    items: [
      {
        key: 'attendance',
        title: 'menu.attendance',
        url: '#',
        icon: CalendarCheck,
        items: [
          {
            title: 'menu.attendanceInput',
            url: '/attendance/input',
            requiredPermission: 'attendances.manage',
          },
          {
            title: 'menu.attendanceRecap',
            url: '/attendance/recap',
            requiredPermission: 'attendances.read',
          },
        ],
      },
    ],
  },
  {
    key: 'mine',
    label: 'menu.section.mine',
    items: [
      {
        key: 'my-scores',
        title: 'menu.myScores',
        url: '/my/scores',
        icon: ClipboardList,
        requiredPermission: 'student-scores.read-own',
      },
      {
        key: 'my-report-card',
        title: 'menu.myReportCard',
        url: '/my/report-card',
        icon: FileText,
        requiredPermission: 'report-cards.read-own',
      },
      {
        key: 'my-attendance',
        title: 'menu.myAttendance',
        url: '/my/attendance',
        icon: CalendarCheck,
        requiredPermission: 'attendances.read-own',
      },
    ],
  },
]
