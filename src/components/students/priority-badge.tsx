import { PRIORITY_STATUS_LABELS, PRIORITY_STATUS_COLORS } from '@/types'

export function PriorityBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
        PRIORITY_STATUS_COLORS[status] ?? 'bg-gray-100 text-gray-600'
      }`}
    >
      {PRIORITY_STATUS_LABELS[status] ?? status}
    </span>
  )
}
