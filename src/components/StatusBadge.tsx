import type { VideoStatus } from '../types'
import { VIDEO_STATUS_LABELS } from '../types'

const STATUS_STYLES: Record<VideoStatus, string> = {
  idea: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400',
  script: 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
  ready: 'bg-blue-100 text-blue-700 dark:bg-blue-500/15 dark:text-blue-400',
  scheduled: 'bg-violet-100 text-violet-700 dark:bg-violet-500/15 dark:text-violet-400',
  published: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
}

export function StatusBadge({ status }: { status: VideoStatus }) {
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_STYLES[status]}`}
    >
      {VIDEO_STATUS_LABELS[status]}
    </span>
  )
}
