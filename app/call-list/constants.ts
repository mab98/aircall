import type { CallFilterStatus } from '@/service/api'

export const callFilterOptions: { value: CallFilterStatus; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'archived', label: 'Archived' },
  { value: 'unarchived', label: 'Unarchived' },
]
