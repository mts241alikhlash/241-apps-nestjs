import type { ColumnDef } from '@tanstack/vue-table'
import { h } from 'vue'
import { Badge } from '@mts241alikhlash/ui/badge'
import type { PersisSubjectState, PersisSubjectStatus } from '../types'

const STATE: Record<
  PersisSubjectState,
  { label: string; variant: 'success' | 'warning' | 'outline' }
> = {
  ready: { label: 'Siap', variant: 'success' },
  incomplete: { label: 'Belum lengkap', variant: 'warning' },
  unmapped: { label: 'Tidak dipetakan', variant: 'outline' },
}

export const raporDigitalColumns: ColumnDef<PersisSubjectStatus>[] = [
  { accessorKey: 'persisName', header: 'Mapel PERSIS' },
  {
    accessorKey: 'sourceSubject',
    header: 'Sumber',
    cell: ({ row }) => row.original.sourceSubject ?? '-',
  },
  {
    accessorKey: 'teacher',
    header: 'Guru',
    cell: ({ row }) => row.original.teacher ?? '-',
  },
  {
    id: 'scores',
    accessorFn: (row) => row.scored,
    header: 'Nilai',
    cell: ({ row }) => `${row.original.scored}/${row.original.total}`,
  },
  {
    accessorKey: 'state',
    header: 'Status',
    cell: ({ row }) =>
      h(
        Badge,
        { variant: STATE[row.original.state].variant },
        () => STATE[row.original.state].label,
      ),
  },
]
