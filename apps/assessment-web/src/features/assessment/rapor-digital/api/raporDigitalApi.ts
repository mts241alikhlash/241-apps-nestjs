import type { ApiSingleResponse } from '@mts241alikhlash/web-shared/types/api'
import api from '@mts241alikhlash/web-shared/utils/api'
import type { PersisClassStatus, RaporDigitalSetting } from '../types'

export const raporDigitalApi = {
  getSetting: () =>
    api.get<ApiSingleResponse<RaporDigitalSetting>>('/rapor-digital/setting'),

  updateSetting: (payload: RaporDigitalSetting) =>
    api.put<ApiSingleResponse<RaporDigitalSetting>>(
      '/rapor-digital/setting',
      payload,
    ),

  getStatus: (classroomId: string) =>
    api.get<ApiSingleResponse<PersisClassStatus>>(
      `/rapor-digital/classes/${classroomId}/status`,
    ),

  uploadPackage: (classroomId: string, file: File) => {
    const form = new FormData()
    form.append('file', file)
    return api.post<ApiSingleResponse<PersisClassStatus>>(
      `/rapor-digital/classes/${classroomId}/package`,
      form,
    )
  },

  downloadRoster: (classroomId: string) =>
    api.get<Blob>(`/rapor-digital/classes/${classroomId}/roster`, {
      responseType: 'blob',
    }),

  downloadFilled: (classroomId: string) =>
    api.get<Blob>(`/rapor-digital/classes/${classroomId}/filled`, {
      responseType: 'blob',
    }),
}
