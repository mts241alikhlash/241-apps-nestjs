// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'

const api = vi.hoisted(() => ({
  getStatus: vi.fn(),
  uploadPackage: vi.fn(),
  downloadRoster: vi.fn(),
  downloadFilled: vi.fn(),
}))
const save = vi.hoisted(() => vi.fn())
vi.mock('../api/raporDigitalApi', () => ({ raporDigitalApi: api }))
vi.mock('../services/raporDigitalService', async (importOriginal) => ({
  ...(await importOriginal()),
  saveDownload: save,
}))
vi.mock('@/features/assessment/homeroom/api/homeroomApi', () => ({
  homeroomApi: {
    getClassrooms: vi.fn().mockResolvedValue({
      data: { data: [{ id: 'class-1', code: 'VII-A', name: null }] },
    }),
  },
}))

import RaporDigitalView from './RaporDigitalView.vue'

const reply = (data: unknown) => Promise.resolve({ data: { data } })

const status = (withPackage: boolean) => ({
  package: withPackage
    ? { packageCode: 'PKT-1', uploadedAt: '2026-12-17T08:00:00.000Z' }
    : null,
  subjects: withPackage
    ? [
        {
          persisName: 'Tafsir',
          sourceSubject: "Tafsir Al-Qur'an",
          teacher: 'Asep',
          scored: 35,
          total: 35,
          state: 'ready',
        },
        {
          persisName: 'Ilmu Nahwu',
          sourceSubject: 'Nahwu',
          teacher: 'Ibnu',
          scored: 10,
          total: 35,
          state: 'incomplete',
        },
        {
          persisName: 'Akhlak',
          sourceSubject: null,
          teacher: null,
          scored: 0,
          total: 35,
          state: 'unmapped',
        },
      ]
    : [],
  programs: withPackage
    ? [{ name: 'Daurah Santri', counts: { MT: 12, ST: 21, BS: 2 } }]
    : [],
})

const buttonNamed = (w: ReturnType<typeof mount>, text: string) => {
  const button = w.findAll('button').find((b) => b.text().includes(text))
  if (!button) throw new Error(`no button ${text}`)
  return button
}

afterEach(() => {
  vi.clearAllMocks()
})

describe('RaporDigitalView', () => {
  it('keeps the filled download disabled until a package is uploaded', async () => {
    api.getStatus.mockReturnValue(reply(status(false)))
    const w = mount(RaporDigitalView)
    await flushPromises()

    expect(api.getStatus).toHaveBeenCalledWith('class-1')
    expect(
      buttonNamed(w, 'Unduh Excel Terisi').attributes('disabled'),
    ).toBeDefined()
  })

  it('shows each PERSIS subject with its state and the Daurah Santri counts', async () => {
    api.getStatus.mockReturnValue(reply(status(true)))
    const w = mount(RaporDigitalView)
    await flushPromises()

    expect(w.text()).toContain('PKT-1')
    expect(w.text()).toContain('Siap')
    expect(w.text()).toContain('Belum lengkap')
    expect(w.text()).toContain('Tidak dipetakan')
    expect(w.text()).toContain('MT 12')
    expect(
      buttonNamed(w, 'Unduh Excel Terisi').attributes('disabled'),
    ).toBeUndefined()
  })

  it('downloads the roster and the filled package for the chosen class', async () => {
    api.getStatus.mockReturnValue(reply(status(true)))
    api.downloadRoster.mockResolvedValue({ data: new Blob(['x']), headers: {} })
    api.downloadFilled.mockResolvedValue({ data: new Blob(['z']), headers: {} })
    const w = mount(RaporDigitalView)
    await flushPromises()

    await buttonNamed(w, 'Unduh Daftar Santri').trigger('click')
    await buttonNamed(w, 'Unduh Excel Terisi').trigger('click')
    await flushPromises()

    expect(api.downloadRoster).toHaveBeenCalledWith('class-1')
    expect(api.downloadFilled).toHaveBeenCalledWith('class-1')
    expect(save).toHaveBeenCalledTimes(2)
  })
})
