import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Account, Video } from '../types'

export type Theme = 'light' | 'dark' | 'system'

interface AppState {
  accounts: Account[]
  videos: Video[]
  theme: Theme

  addAccount: (account: Account) => void
  updateAccount: (id: string, patch: Partial<Account>) => void
  deleteAccount: (id: string) => void

  addVideo: (video: Video) => void
  updateVideo: (id: string, patch: Partial<Video>) => void
  deleteVideo: (id: string) => void

  setTheme: (theme: Theme) => void
}

export const useStore = create<AppState>()(
  persist(
    (set) => ({
      accounts: [],
      videos: [],
      theme: 'system',

      addAccount: (account) =>
        set((state) => ({ accounts: [...state.accounts, account] })),
      updateAccount: (id, patch) =>
        set((state) => ({
          accounts: state.accounts.map((a) => (a.id === id ? { ...a, ...patch } : a)),
        })),
      deleteAccount: (id) =>
        set((state) => ({
          accounts: state.accounts.filter((a) => a.id !== id),
          videos: state.videos.map((v) => ({
            ...v,
            accountIds: v.accountIds.filter((aid) => aid !== id),
          })),
        })),

      addVideo: (video) => set((state) => ({ videos: [...state.videos, video] })),
      updateVideo: (id, patch) =>
        set((state) => ({
          videos: state.videos.map((v) =>
            v.id === id ? { ...v, ...patch, updatedAt: new Date().toISOString() } : v,
          ),
        })),
      deleteVideo: (id) =>
        set((state) => ({ videos: state.videos.filter((v) => v.id !== id) })),

      setTheme: (theme) => set({ theme }),
    }),
    { name: 'videogest-storage' },
  ),
)
