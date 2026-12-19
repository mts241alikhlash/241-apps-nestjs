// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'

const api = vi.hoisted(() => ({
  getSetting: vi.fn(),
  updateSetting: vi.fn(),
}))
vi.mock('../api/raporDigitalApi', () => ({ raporDigitalApi: api }))
vi.mock('vue-sonner', () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

import RaporDigitalSettingView from './RaporDigitalSettingView.vue'

const setting = {
  subjectMapping: [
    { persisName: 'Tafsir', appSubject: "Tafsir Al-Qur'an" },
    { persisName: 'Akhlak', appSubject: null },
  ],
  bandDescriptions: [],
  daurahMt: 85,
  daurahSt: 70,
}

const reply = (data: unknown) => Promise.resolve({ data: { data } })

afterEach(() => vi.clearAllMocks())

describe('RaporDigitalSettingView', () => {
  it('saves the edited mapping and limits', async () => {
    api.getSetting.mockReturnValue(reply(setting))
    api.updateSetting.mockImplementation((payload: unknown) => reply(payload))
    const w = mount(RaporDigitalSettingView)
    await flushPromises()

    await w.find('input[name="mapping-Akhlak"]').setValue('Akidah Akhlak')
    await w.find('input[name="daurah-mt"]').setValue('90')
    await w.find('form').trigger('submit')
    await flushPromises()

    expect(api.updateSetting).toHaveBeenCalledWith({
      subjectMapping: [
        { persisName: 'Tafsir', appSubject: "Tafsir Al-Qur'an" },
        { persisName: 'Akhlak', appSubject: 'Akidah Akhlak' },
      ],
      bandDescriptions: [],
      daurahMt: 90,
      daurahSt: 70,
    })
  })

  it('shows the server message when saving fails', async () => {
    api.getSetting.mockReturnValue(reply(setting))
    api.updateSetting.mockRejectedValue({
      response: {
        status: 400,
        data: { message: 'Batas Daurah Santri tidak valid' },
      },
    })
    const w = mount(RaporDigitalSettingView)
    await flushPromises()

    await w.find('form').trigger('submit')
    await flushPromises()

    expect(w.text()).toContain('Batas Daurah Santri tidak valid')
  })
})
