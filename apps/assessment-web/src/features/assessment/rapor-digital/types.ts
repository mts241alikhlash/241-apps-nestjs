export interface SubjectMappingEntry {
  persisName: string
  appSubject: string | null
}

export interface BandDescriptionsEntry {
  persisName: string
  descriptions: string[]
}

export interface RaporDigitalSetting {
  subjectMapping: SubjectMappingEntry[]
  bandDescriptions: BandDescriptionsEntry[]
  daurahMt: number
  daurahSt: number
}

export type PersisSubjectState = 'ready' | 'incomplete' | 'unmapped'

export interface PersisSubjectStatus {
  persisName: string
  sourceSubject: string | null
  teacher: string | null
  scored: number
  total: number
  state: PersisSubjectState
}

export interface PersisProgramStatus {
  name: string
  counts: Record<string, number>
}

export interface PersisClassStatus {
  package: { packageCode: string; uploadedAt: string } | null
  subjects: PersisSubjectStatus[]
  programs: PersisProgramStatus[]
}
