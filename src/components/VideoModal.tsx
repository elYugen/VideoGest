import { useState } from 'react'
import type { Video, VideoStatus } from '../types'
import { VIDEO_STATUSES, VIDEO_STATUS_LABELS } from '../types'
import { Modal } from './Modal'
import { ImageDropField } from './ImageDropField'
import { Avatar } from './Avatar'
import { PlatformIcon } from './PlatformIcon'
import { useStore } from '../store/useStore'
import { exportVideoToDocx } from '../utils/exportDocx'
import { Trash2, FileDown } from 'lucide-react'

interface Props {
  video?: Video
  defaultDate?: string
  onClose: () => void
}

const INPUT_CLASS =
  'w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500'
const LABEL_CLASS = 'block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5'

function toLocalInputValue(iso?: string) {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function parseHashtags(input: string): string[] {
  return input
    .split(/[\s,]+/)
    .map((h) => h.replace(/^#/, '').trim())
    .filter(Boolean)
}

export function VideoModal({ video, defaultDate, onClose }: Props) {
  const accounts = useStore((s) => s.accounts)
  const addVideo = useStore((s) => s.addVideo)
  const updateVideo = useStore((s) => s.updateVideo)
  const deleteVideo = useStore((s) => s.deleteVideo)

  const [title, setTitle] = useState(video?.title ?? '')
  const [hook, setHook] = useState(video?.hook ?? '')
  const [script, setScript] = useState(video?.script ?? '')
  const [caption, setCaption] = useState(video?.caption ?? '')
  const [hashtagsTiktokInput, setHashtagsTiktokInput] = useState((video?.hashtagsTiktok ?? []).join(' '))
  const [hashtagsReelInput, setHashtagsReelInput] = useState((video?.hashtagsReel ?? []).join(' '))
  const [hashtagsYoutubeInput, setHashtagsYoutubeInput] = useState((video?.hashtagsYoutube ?? []).join(' '))
  const [thumbnail, setThumbnail] = useState<string | undefined>(video?.thumbnail)
  const [accountIds, setAccountIds] = useState<string[]>(video?.accountIds ?? [])
  const [status, setStatus] = useState<VideoStatus>(video?.status ?? 'idea')
  const [scheduledAt, setScheduledAt] = useState(
    toLocalInputValue(video?.scheduledAt) || toLocalInputValue(defaultDate),
  )
  const [notes, setNotes] = useState(video?.notes ?? '')

  const canSave = title.trim().length > 0

  function toggleAccount(id: string) {
    setAccountIds((prev) => (prev.includes(id) ? prev.filter((a) => a !== id) : [...prev, id]))
  }

  function handleSave() {
    if (!canSave) return
    const hashtagsTiktok = parseHashtags(hashtagsTiktokInput)
    const hashtagsReel = parseHashtags(hashtagsReelInput)
    const hashtagsYoutube = parseHashtags(hashtagsYoutubeInput)

    const finalStatus: VideoStatus = scheduledAt && status !== 'published' ? 'scheduled' : status
    const scheduledIso = scheduledAt ? new Date(scheduledAt).toISOString() : undefined

    if (video) {
      updateVideo(video.id, {
        title: title.trim(),
        hook,
        script,
        caption,
        hashtagsTiktok,
        hashtagsReel,
        hashtagsYoutube,
        thumbnail,
        accountIds,
        status: finalStatus,
        scheduledAt: scheduledIso,
        notes,
      })
    } else {
      const now = new Date().toISOString()
      addVideo({
        id: crypto.randomUUID(),
        title: title.trim(),
        hook,
        script,
        caption,
        hashtagsTiktok,
        hashtagsReel,
        hashtagsYoutube,
        thumbnail,
        accountIds,
        status: finalStatus,
        scheduledAt: scheduledIso,
        notes,
        createdAt: now,
        updatedAt: now,
      })
    }
    onClose()
  }

  function handleExport() {
    if (!video) return
    exportVideoToDocx(video, accounts)
  }

  return (
    <Modal title={video ? 'Modifier la vidéo' : 'Nouvelle vidéo'} onClose={onClose} wide>
      <div className="grid grid-cols-1 sm:grid-cols-[160px_1fr] gap-5">
        <ImageDropField
          value={thumbnail}
          onChange={setThumbnail}
          maxSize={800}
          className="w-full aspect-[9/16] sm:w-[160px]"
          label="Miniature"
        />

        <div className="space-y-4 min-w-0">
          <div>
            <label className={LABEL_CLASS}>Titre</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex : 3 astuces pour..."
              className={INPUT_CLASS}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Hook (accroche)</label>
            <textarea
              value={hook}
              onChange={(e) => setHook(e.target.value)}
              rows={2}
              placeholder="La phrase des 3 premières secondes qui capte l'attention…"
              className={`${INPUT_CLASS} resize-none`}
            />
          </div>

          <div>
            <label className={LABEL_CLASS}>Statut</label>
            <div className="flex flex-wrap gap-1.5">
              {VIDEO_STATUSES.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`px-2.5 py-1 rounded-full text-xs font-medium border transition-colors ${
                    status === s
                      ? 'bg-violet-600 border-violet-600 text-white'
                      : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  {VIDEO_STATUS_LABELS[s]}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5">
        <label className={LABEL_CLASS}>Script</label>
        <textarea
          value={script}
          onChange={(e) => setScript(e.target.value)}
          rows={6}
          placeholder="Écrivez le déroulé complet de la vidéo, plan par plan…"
          className={`${INPUT_CLASS} resize-none font-mono`}
        />
      </div>

      <div className="mt-5">
        <label className={LABEL_CLASS}>Légende / description de publication</label>
        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          rows={2}
          placeholder="Texte qui accompagnera la publication…"
          className={`${INPUT_CLASS} resize-none`}
        />
      </div>

      <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className={`${LABEL_CLASS} flex items-center gap-1.5`}>
            <PlatformIcon platform="tiktok" className="w-3.5 h-3.5" /> Hashtags TikTok
          </label>
          <input
            value={hashtagsTiktokInput}
            onChange={(e) => setHashtagsTiktokInput(e.target.value)}
            placeholder="fyp viral astuce"
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={`${LABEL_CLASS} flex items-center gap-1.5`}>
            <PlatformIcon platform="instagram" className="w-3.5 h-3.5" /> Hashtags Reel
          </label>
          <input
            value={hashtagsReelInput}
            onChange={(e) => setHashtagsReelInput(e.target.value)}
            placeholder="reels instagram viral"
            className={INPUT_CLASS}
          />
        </div>
        <div>
          <label className={`${LABEL_CLASS} flex items-center gap-1.5`}>
            <PlatformIcon platform="youtube_shorts" className="w-3.5 h-3.5" /> Hashtags YouTube
          </label>
          <input
            value={hashtagsYoutubeInput}
            onChange={(e) => setHashtagsYoutubeInput(e.target.value)}
            placeholder="shorts youtube astuce"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="mt-5">
        <label className={LABEL_CLASS}>Comptes cibles</label>
        {accounts.length === 0 ? (
          <p className="text-sm text-zinc-400 dark:text-zinc-500">Ajoutez d'abord un compte dans l'onglet Comptes.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {accounts.map((acc) => {
              const active = accountIds.includes(acc.id)
              return (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => toggleAccount(acc.id)}
                  className={`flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full border text-sm transition-colors ${
                    active
                      ? 'border-violet-500 bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-400'
                      : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  <Avatar account={acc} size={22} />
                  {acc.displayName}
                </button>
              )
            })}
          </div>
        )}
      </div>

      <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={LABEL_CLASS}>Date de publication planifiée</label>
          <input
            type="datetime-local"
            value={scheduledAt}
            onChange={(e) => setScheduledAt(e.target.value)}
            className={`${INPUT_CLASS} dark:[color-scheme:dark]`}
          />
        </div>
        <div>
          <label className={LABEL_CLASS}>Notes internes</label>
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Musique, effets, rappel…"
            className={INPUT_CLASS}
          />
        </div>
      </div>

      <div className="flex items-center justify-between pt-6 mt-2 border-t border-zinc-100 dark:border-zinc-800">
        {video ? (
          <div className="flex items-center gap-4">
            <button
              onClick={() => {
                if (confirm('Supprimer cette vidéo ?')) {
                  deleteVideo(video.id)
                  onClose()
                }
              }}
              className="flex items-center gap-1.5 text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-medium"
            >
              <Trash2 className="w-4 h-4" /> Supprimer
            </button>
            <button
              onClick={handleExport}
              className="flex items-center gap-1.5 text-sm text-zinc-600 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 font-medium"
            >
              <FileDown className="w-4 h-4" /> Exporter en Word
            </button>
          </div>
        ) : (
          <span />
        )}
        <div className="flex gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg"
          >
            Annuler
          </button>
          <button
            onClick={handleSave}
            disabled={!canSave}
            className="px-4 py-2 text-sm font-medium text-white bg-violet-600 hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg"
          >
            Enregistrer
          </button>
        </div>
      </div>
    </Modal>
  )
}
