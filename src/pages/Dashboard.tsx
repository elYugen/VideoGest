import { useMemo, useState } from 'react'
import { useStore } from '../store/useStore'
import { StatusBadge } from '../components/StatusBadge'
import { VideoModal } from '../components/VideoModal'
import { VIDEO_STATUSES, VIDEO_STATUS_LABELS, type Video } from '../types'
import { Clapperboard, Users, CalendarClock, Plus } from 'lucide-react'
import { PlatformIcon, PLATFORM_COLORS } from '../components/PlatformIcon'

export function Dashboard() {
  const accounts = useStore((s) => s.accounts)
  const videos = useStore((s) => s.videos)
  const [editing, setEditing] = useState<Video | null>(null)
  const [creating, setCreating] = useState(false)

  const upcoming = useMemo(
    () =>
      videos
        .filter((v) => v.scheduledAt && new Date(v.scheduledAt) >= new Date())
        .sort((a, b) => new Date(a.scheduledAt!).getTime() - new Date(b.scheduledAt!).getTime())
        .slice(0, 6),
    [videos],
  )

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const s of VIDEO_STATUSES) counts[s] = 0
    for (const v of videos) counts[v.status]++
    return counts
  }, [videos])

  const accountById = (id: string) => accounts.find((a) => a.id === id)

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">Tableau de bord</h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">Vue d'ensemble de votre production de contenu.</p>
        </div>
        <button
          onClick={() => setCreating(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium rounded-lg"
        >
          <Plus className="w-4 h-4" /> Nouvelle vidéo
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5">
          <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 text-sm mb-2">
            <Users className="w-4 h-4" /> Comptes actifs
          </div>
          <div className="text-3xl font-semibold">{accounts.length}</div>
        </div>
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5">
          <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 text-sm mb-2">
            <Clapperboard className="w-4 h-4" /> Vidéos au total
          </div>
          <div className="text-3xl font-semibold">{videos.length}</div>
        </div>
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5">
          <div className="flex items-center gap-2 text-zinc-500 dark:text-zinc-400 text-sm mb-2">
            <CalendarClock className="w-4 h-4" /> À publier
          </div>
          <div className="text-3xl font-semibold">{statusCounts.scheduled}</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 mb-8">
        {VIDEO_STATUSES.map((s) => (
          <div key={s} className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-4 text-center">
            <div className="text-2xl font-semibold">{statusCounts[s]}</div>
            <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{VIDEO_STATUS_LABELS[s]}</div>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800">
        <div className="px-5 py-4 border-b border-zinc-100 dark:border-zinc-800 font-medium text-sm text-zinc-700 dark:text-zinc-300">
          Prochaines publications
        </div>
        {upcoming.length === 0 ? (
          <div className="px-5 py-10 text-center text-sm text-zinc-400 dark:text-zinc-500">
            Aucune vidéo planifiée pour le moment.
          </div>
        ) : (
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {upcoming.map((v) => (
              <button
                key={v.id}
                onClick={() => setEditing(v)}
                className="w-full flex items-center gap-4 px-5 py-3.5 hover:bg-zinc-50 dark:hover:bg-zinc-800/60 text-left"
              >
                <div className="w-10 h-14 rounded-md bg-zinc-100 dark:bg-zinc-800 overflow-hidden shrink-0">
                  {v.thumbnail && <img src={v.thumbnail} className="w-full h-full object-cover" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm text-zinc-900 dark:text-zinc-100 truncate">{v.title}</div>
                  <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                    {new Date(v.scheduledAt!).toLocaleString('fr-FR', {
                      weekday: 'short',
                      day: 'numeric',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                </div>
                <div className="flex -space-x-1.5">
                  {v.accountIds.map((id) => {
                    const acc = accountById(id)
                    if (!acc) return null
                    const colors = PLATFORM_COLORS[acc.platform]
                    return (
                      <div
                        key={id}
                        className={`w-6 h-6 rounded-full ring-2 ring-white dark:ring-zinc-900 flex items-center justify-center text-white ${colors.bg}`}
                        title={acc.displayName}
                      >
                        <PlatformIcon platform={acc.platform} className="w-3 h-3" />
                      </div>
                    )
                  })}
                </div>
                <StatusBadge status={v.status} />
              </button>
            ))}
          </div>
        )}
      </div>

      {editing && <VideoModal video={editing} onClose={() => setEditing(null)} />}
      {creating && <VideoModal onClose={() => setCreating(false)} />}
    </div>
  )
}
