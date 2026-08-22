import { useMemo, useState } from 'react'
import { DragDropContext, Droppable, Draggable, type DropResult } from '@hello-pangea/dnd'
import { useStore } from '../store/useStore'
import { VideoModal } from '../components/VideoModal'
import { PlatformIcon, PLATFORM_COLORS } from '../components/PlatformIcon'
import { VIDEO_STATUSES, VIDEO_STATUS_LABELS, type Platform, type Video } from '../types'
import { exportVideosToDocx } from '../utils/exportDocx'
import { Plus, Search, Hash, FileDown } from 'lucide-react'

function hashtagCount(v: Video) {
  return (v.hashtagsTiktok?.length ?? 0) + (v.hashtagsReel?.length ?? 0) + (v.hashtagsYoutube?.length ?? 0)
}

export function Videos() {
  const accounts = useStore((s) => s.accounts)
  const videos = useStore((s) => s.videos)
  const updateVideo = useStore((s) => s.updateVideo)

  const [editing, setEditing] = useState<Video | null>(null)
  const [creating, setCreating] = useState(false)
  const [search, setSearch] = useState('')
  const [platformFilter, setPlatformFilter] = useState<Platform | 'all'>('all')

  const filtered = useMemo(() => {
    return videos.filter((v) => {
      if (search && !v.title.toLowerCase().includes(search.toLowerCase())) return false
      if (platformFilter !== 'all') {
        const accs = v.accountIds.map((id) => accounts.find((a) => a.id === id))
        if (!accs.some((a) => a?.platform === platformFilter)) return false
      }
      return true
    })
  }, [videos, search, platformFilter, accounts])

  function handleDragEnd(result: DropResult) {
    if (!result.destination) return
    const newStatus = result.destination.droppableId as Video['status']
    if (newStatus !== result.source.droppableId) {
      updateVideo(result.draggableId, { status: newStatus })
    }
  }

  const accountById = (id: string) => accounts.find((a) => a.id === id)

  return (
    <div className="p-8 max-w-[1400px] mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">Vidéos</h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">Suivez votre pipeline de production, de l'idée à la publication.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => exportVideosToDocx(filtered, accounts)}
            disabled={filtered.length === 0}
            className="flex items-center gap-2 px-4 py-2.5 border border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed text-sm font-medium rounded-lg"
          >
            <FileDown className="w-4 h-4" /> Exporter en Word
          </button>
          <button
            onClick={() => setCreating(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium rounded-lg"
          >
            <Plus className="w-4 h-4" /> Nouvelle vidéo
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 dark:text-zinc-500" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher une vidéo…"
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>
        <div className="flex gap-1.5">
          <button
            onClick={() => setPlatformFilter('all')}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border ${
              platformFilter === 'all'
                ? 'bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 border-zinc-900 dark:border-zinc-100'
                : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800'
            }`}
          >
            Toutes plateformes
          </button>
          {(['tiktok', 'instagram', 'youtube_shorts'] as Platform[]).map((p) => {
            const active = platformFilter === p
            const colors = PLATFORM_COLORS[p]
            return (
              <button
                key={p}
                onClick={() => setPlatformFilter(p)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                  active
                    ? `text-white border-transparent ${colors.bg}`
                    : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                }`}
              >
                <PlatformIcon platform={p} className="w-3 h-3" />
              </button>
            )
          })}
        </div>
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
          {VIDEO_STATUSES.map((status) => {
            const items = filtered.filter((v) => v.status === status)
            return (
              <Droppable droppableId={status} key={status}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`min-w-0 rounded-xl p-3 min-h-[200px] transition-colors ${
                      snapshot.isDraggingOver ? 'bg-violet-50 dark:bg-violet-500/10' : 'bg-zinc-100/60 dark:bg-zinc-900/60'
                    }`}
                  >
                    <div className="flex items-center justify-between px-1 mb-3">
                      <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">{VIDEO_STATUS_LABELS[status]}</span>
                      <span className="text-xs text-zinc-400 dark:text-zinc-500">{items.length}</span>
                    </div>
                    <div className="space-y-2.5">
                      {items.map((v, index) => (
                        <Draggable draggableId={v.id} index={index} key={v.id}>
                          {(dragProvided, dragSnapshot) => (
                            <div
                              ref={dragProvided.innerRef}
                              {...dragProvided.draggableProps}
                              {...dragProvided.dragHandleProps}
                              onClick={() => setEditing(v)}
                              className={`bg-white dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700 p-3 cursor-pointer hover:shadow-md dark:hover:shadow-black/30 transition-shadow ${
                                dragSnapshot.isDragging ? 'shadow-lg ring-2 ring-violet-400' : ''
                              }`}
                            >
                              <div className="flex gap-2.5">
                                <div className="w-12 h-16 rounded-lg bg-zinc-100 dark:bg-zinc-700 overflow-hidden shrink-0">
                                  {v.thumbnail && <img src={v.thumbnail} className="w-full h-full object-cover" />}
                                </div>
                                <div className="min-w-0 flex-1">
                                  <div className="text-sm font-medium text-zinc-900 dark:text-zinc-100 line-clamp-2">{v.title}</div>
                                  {v.hook && (
                                    <div className="text-xs text-zinc-500 dark:text-zinc-400 mt-1 line-clamp-2">{v.hook}</div>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center justify-between mt-2.5">
                                <div className="flex -space-x-1.5">
                                  {v.accountIds.slice(0, 4).map((id) => {
                                    const acc = accountById(id)
                                    if (!acc) return null
                                    const colors = PLATFORM_COLORS[acc.platform]
                                    return (
                                      <div
                                        key={id}
                                        className={`w-5 h-5 rounded-full ring-2 ring-white dark:ring-zinc-800 flex items-center justify-center text-white ${colors.bg}`}
                                        title={acc.displayName}
                                      >
                                        <PlatformIcon platform={acc.platform} className="w-2.5 h-2.5" />
                                      </div>
                                    )
                                  })}
                                </div>
                                {hashtagCount(v) > 0 && (
                                  <span className="flex items-center gap-0.5 text-[11px] text-zinc-400 dark:text-zinc-500">
                                    <Hash className="w-3 h-3" /> {hashtagCount(v)}
                                  </span>
                                )}
                              </div>
                              {v.scheduledAt && (
                                <div className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-1.5">
                                  {new Date(v.scheduledAt).toLocaleDateString('fr-FR', {
                                    day: 'numeric',
                                    month: 'short',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })}
                                </div>
                              )}
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                      {items.length === 0 && (
                        <div className="text-center text-xs text-zinc-400 dark:text-zinc-500 py-6">Aucune vidéo</div>
                      )}
                    </div>
                  </div>
                )}
              </Droppable>
            )
          })}
        </div>
      </DragDropContext>

      {editing && (
        <VideoModal
          video={editing}
          onClose={() => {
            setEditing(null)
          }}
        />
      )}
      {creating && <VideoModal onClose={() => setCreating(false)} />}
    </div>
  )
}
