import { useState } from 'react'
import type { Account, Platform } from '../types'
import { PLATFORMS, PLATFORM_LABELS } from '../types'
import { Modal } from './Modal'
import { ImageDropField } from './ImageDropField'
import { PlatformIcon, PLATFORM_COLORS } from './PlatformIcon'
import { useStore } from '../store/useStore'

interface Props {
  account?: Account
  onClose: () => void
}

export function AccountModal({ account, onClose }: Props) {
  const addAccount = useStore((s) => s.addAccount)
  const updateAccount = useStore((s) => s.updateAccount)
  const deleteAccount = useStore((s) => s.deleteAccount)

  const [platform, setPlatform] = useState<Platform>(account?.platform ?? 'tiktok')
  const [username, setUsername] = useState(account?.username ?? '')
  const [displayName, setDisplayName] = useState(account?.displayName ?? '')
  const [description, setDescription] = useState(account?.description ?? '')
  const [profilePhoto, setProfilePhoto] = useState<string | undefined>(account?.profilePhoto)

  const canSave = username.trim().length > 0 && displayName.trim().length > 0

  function handleSave() {
    if (!canSave) return
    if (account) {
      updateAccount(account.id, { platform, username, displayName, description, profilePhoto })
    } else {
      addAccount({
        id: crypto.randomUUID(),
        platform,
        username: username.trim(),
        displayName: displayName.trim(),
        description: description.trim(),
        profilePhoto,
        createdAt: new Date().toISOString(),
      })
    }
    onClose()
  }

  return (
    <Modal title={account ? 'Modifier le compte' : 'Ajouter un compte'} onClose={onClose}>
      <div className="space-y-4">
        <div className="flex justify-center">
          <ImageDropField
            value={profilePhoto}
            onChange={setProfilePhoto}
            maxSize={400}
            rounded
            className="w-24 h-24"
            label="Photo"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Plateforme</label>
          <div className="grid grid-cols-3 gap-2">
            {PLATFORMS.map((p) => {
              const active = platform === p
              const colors = PLATFORM_COLORS[p]
              return (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPlatform(p)}
                  className={`flex flex-col items-center gap-1.5 py-2.5 rounded-xl border text-xs font-medium transition-colors ${
                    active
                      ? `border-transparent text-white ${colors.bg}`
                      : 'border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-zinc-800'
                  }`}
                >
                  <PlatformIcon platform={p} className="w-4 h-4" />
                  {PLATFORM_LABELS[p]}
                </button>
              )
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Nom affiché</label>
          <input
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            placeholder="Ex : Léo Créateur"
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Identifiant</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="@pseudo"
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">Description / bio</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="Décrivez ce compte : thématique, ton, audience…"
            className="w-full rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-500 px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-violet-500"
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          {account ? (
            <button
              onClick={() => {
                if (confirm('Supprimer ce compte ? Les vidéos associées seront détachées.')) {
                  deleteAccount(account.id)
                  onClose()
                }
              }}
              className="text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-medium"
            >
              Supprimer
            </button>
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
      </div>
    </Modal>
  )
}
