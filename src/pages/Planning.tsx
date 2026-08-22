import { useMemo, useState } from 'react'
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  format,
  isSameMonth,
  isSameDay,
  isToday,
  addMonths,
  subMonths,
} from 'date-fns'
import { fr } from 'date-fns/locale'
import { useStore } from '../store/useStore'
import { VideoModal } from '../components/VideoModal'
import { PlatformIcon, PLATFORM_COLORS } from '../components/PlatformIcon'
import type { Video } from '../types'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'

const WEEKDAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']

export function Planning() {
  const accounts = useStore((s) => s.accounts)
  const videos = useStore((s) => s.videos)
  const [month, setMonth] = useState(new Date())
  const [editing, setEditing] = useState<Video | null>(null)
  const [creatingDate, setCreatingDate] = useState<Date | null>(null)

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 1 })
    const end = endOfWeek(endOfMonth(month), { weekStartsOn: 1 })
    return eachDayOfInterval({ start, end })
  }, [month])

  const scheduledVideos = useMemo(() => videos.filter((v) => v.scheduledAt), [videos])

  function videosForDay(day: Date) {
    return scheduledVideos.filter((v) => isSameDay(new Date(v.scheduledAt!), day))
  }

  const accountById = (id: string) => accounts.find((a) => a.id === id)

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">Planning</h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">Visualisez vos publications planifiées.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMonth((m) => subMonths(m, 1))}
            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="text-sm font-medium w-36 text-center capitalize">
            {format(month, 'MMMM yyyy', { locale: fr })}
          </div>
          <button
            onClick={() => setMonth((m) => addMonths(m, 1))}
            className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            onClick={() => setMonth(new Date())}
            className="ml-1 px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-sm"
          >
            Aujourd'hui
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
        <div className="grid grid-cols-7 border-b border-zinc-100 dark:border-zinc-800">
          {WEEKDAYS.map((d) => (
            <div key={d} className="px-2 py-2.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 text-center">
              {d}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7">
          {days.map((day) => {
            const inMonth = isSameMonth(day, month)
            const dayVideos = videosForDay(day)
            return (
              <div
                key={day.toISOString()}
                className={`min-h-[120px] border-b border-r border-zinc-100 dark:border-zinc-800 p-2 group relative ${
                  inMonth ? 'bg-white dark:bg-zinc-900' : 'bg-zinc-50/60 dark:bg-zinc-950/40'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span
                    className={`text-xs w-6 h-6 flex items-center justify-center rounded-full ${
                      isToday(day)
                        ? 'bg-violet-600 text-white font-semibold'
                        : inMonth
                          ? 'text-zinc-600 dark:text-zinc-400'
                          : 'text-zinc-300 dark:text-zinc-700'
                    }`}
                  >
                    {format(day, 'd')}
                  </span>
                  <button
                    onClick={() => setCreatingDate(day)}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded text-zinc-400 dark:text-zinc-500 hover:text-violet-600 dark:hover:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-500/10 transition-opacity"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="space-y-1">
                  {dayVideos.map((v) => {
                    const firstAccount = v.accountIds.length ? accountById(v.accountIds[0]) : undefined
                    const colors = firstAccount ? PLATFORM_COLORS[firstAccount.platform] : null
                    return (
                      <button
                        key={v.id}
                        onClick={() => setEditing(v)}
                        className="w-full flex items-center gap-1 px-1.5 py-1 rounded-md bg-zinc-50 dark:bg-zinc-800 hover:bg-violet-50 dark:hover:bg-violet-500/10 text-left"
                      >
                        {firstAccount && colors && (
                          <span className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-white shrink-0 ${colors.bg}`}>
                            <PlatformIcon platform={firstAccount.platform} className="w-2 h-2" />
                          </span>
                        )}
                        <span className="text-[11px] text-zinc-700 dark:text-zinc-300 truncate">{v.title}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {editing && <VideoModal video={editing} onClose={() => setEditing(null)} />}
      {creatingDate && (
        <VideoModal defaultDate={creatingDate.toISOString()} onClose={() => setCreatingDate(null)} />
      )}
    </div>
  )
}
