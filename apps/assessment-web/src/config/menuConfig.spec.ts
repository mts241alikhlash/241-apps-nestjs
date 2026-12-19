import { describe, expect, it } from 'vitest'
import { menuSections } from './menuConfig'

describe('menuConfig', () => {
  it('puts extracurricular scores under an Ekstrakurikuler group', () => {
    const items = menuSections.flatMap((section) => section.items)
    const group = items.find((entry) => entry.key === 'extracurricular')

    expect(group?.title).toBe('menu.extracurricular')
    expect(group?.items).toEqual([
      expect.objectContaining({
        title: 'menu.extracurricularScores',
        url: '/extracurricular/scores',
        requiredPermission: 'extracurricular-scores.manage-all',
      }),
    ])
    expect(items.some((entry) => entry.key === 'extracurricular-scores')).toBe(
      false,
    )
  })

  it('groups the rapor pages under one Rapor menu', () => {
    const rapor = menuSections
      .flatMap((section) => section.items)
      .find((entry) => entry.key === 'rapor')

    expect(rapor?.items?.map((entry) => entry.url)).toEqual([
      '/report-card',
      '/report-card/print',
      '/assessment/rapor-digital',
    ])
    expect(rapor?.items?.at(-1)).toEqual(
      expect.objectContaining({
        title: 'menu.raporDigital',
        requiredPermission: 'rapor-digital.manage',
      }),
    )
    const settings = menuSections
      .flatMap((section) => section.items)
      .find((entry) => entry.key === 'settings')
    expect(settings?.items).toContainEqual(
      expect.objectContaining({
        title: 'menu.raporFormatSettings',
        url: '/settings/report-card',
        requiredPermission: 'report-cards.update',
      }),
    )
    expect(settings?.items).toContainEqual(
      expect.objectContaining({
        title: 'menu.raporDigitalSetting',
        url: '/settings/rapor-digital',
        requiredPermission: 'rapor-digital.manage',
      }),
    )
  })

  it('scopes legacy assessment menus to admin or coordinator permissions', () => {
    const subItems = menuSections
      .flatMap((section) => section.items)
      .flatMap((item) => item.items ?? [])

    const permissionOf = (url: string) =>
      subItems.find((entry) => entry.url === url)?.requiredPermission

    expect(permissionOf('/assessment/score-exchange')).toBe(
      'assessment-items.rdm-push-all',
    )
    expect(permissionOf('/exam-score/export')).toBe(
      'assessment-items.rdm-push-all',
    )
    expect(permissionOf('/exam-score')).toBe('exam-scores.read-all')
    expect(permissionOf('/class-teacher/report-data')).toBe(
      'homeroom-records.read-all',
    )
    expect(permissionOf('/class-teacher/ledger')).toBe(
      'homeroom-records.read-all',
    )
  })
})
