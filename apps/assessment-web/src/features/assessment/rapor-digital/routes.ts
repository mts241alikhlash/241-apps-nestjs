import type { RouteRecordRaw } from 'vue-router'

export const raporDigitalRoutes: RouteRecordRaw[] = [
  {
    path: '/assessment/rapor-digital',
    name: 'rapor-digital',
    component: () => import('./views/RaporDigitalView.vue'),
    meta: {
      title: 'Rapor Digital PERSIS',
      requiresAuth: true,
      requiredPermission: 'rapor-digital.manage',
      breadcrumbs: [
        { title: 'Rapor', href: '#' },
        { title: 'Rapor Digital PERSIS' },
      ],
    },
  },
  {
    path: '/settings/rapor-digital',
    name: 'rapor-digital-settings',
    component: () => import('./views/RaporDigitalSettingView.vue'),
    meta: {
      title: 'Pengaturan Rapor Digital',
      requiresAuth: true,
      requiredPermission: 'rapor-digital.manage',
      breadcrumbs: [
        { title: 'Pengaturan', href: '#' },
        { title: 'Pengaturan Rapor Digital' },
      ],
    },
  },
]
