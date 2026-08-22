import { useState } from 'react'
import { useStore } from '../store/useStore'
import { Avatar } from '../components/Avatar'
import { AccountModal } from '../components/AccountModal'
import { PLATFORM_LABELS, type Account } from '../types'
import { Plus, Pencil } from 'lucide-react'

export function Accounts() {
  const accounts = useStore((s) => s.accounts)
  const videos = useStore((s) => s.videos)
  const [editing, setEditing] = useState<Account | null>(null)
  const [creating, setCreating] = useState(false)

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-100">Comptes</h1>
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">Gérez vos comptes TikTok, Instagram et YouTube Shorts.</p>
        </div>
        <button
          onClick={() => setCreating(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium rounded-lg"
        >
          <Plus className="w-4 h-4" /> Ajouter un compte
        </button>
      </div>

      {accounts.length === 0 ? (
        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700 py-16 text-center">
          <p className="text-zinc-500 dark:text-zinc-400 text-sm mb-4">Vous n'avez encore ajouté aucun compte.</p>
          <button
            onClick={() => setCreating(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium rounded-lg"
          >
            <Plus className="w-4 h-4" /> Ajouter mon premier compte
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.map((acc) => {
            const count = videos.filter((v) => v.accountIds.includes(acc.id)).length
            return (
              <div key={acc.id} className="bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-5 relative group">
                <button
                  onClick={() => setEditing(acc)}
                  className="absolute top-4 right-4 p-1.5 rounded-full text-zinc-400 dark:text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <div className="flex items-center gap-3">
                  <Avatar account={acc} size={52} />
                  <div className="min-w-0">
                    <div className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">{acc.displayName}</div>
                    <div className="text-sm text-zinc-500 dark:text-zinc-400 truncate">@{acc.username}</div>
                  </div>
                </div>
                {acc.description && (
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-3 line-clamp-3">{acc.description}</p>
                )}
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400">
                  <span>{PLATFORM_LABELS[acc.platform]}</span>
                  <span>{count} vidéo{count !== 1 ? 's' : ''}</span>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {editing && <AccountModal account={editing} onClose={() => setEditing(null)} />}
      {creating && <AccountModal onClose={() => setCreating(false)} />}
    </div>
  )
}
