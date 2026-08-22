import type { Platform } from '../types'

interface Props {
  platform: Platform
  className?: string
}

export const PLATFORM_COLORS: Record<Platform, { bg: string; text: string; ring: string; solid: string }> = {
  tiktok: { bg: 'bg-zinc-900', text: 'text-zinc-900', ring: 'ring-zinc-900/20', solid: '#111827' },
  instagram: { bg: 'bg-fuchsia-600', text: 'text-fuchsia-600', ring: 'ring-fuchsia-600/20', solid: '#d6249f' },
  youtube_shorts: { bg: 'bg-red-600', text: 'text-red-600', ring: 'ring-red-600/20', solid: '#ff0000' },
}

export function PlatformIcon({ platform, className = 'w-4 h-4' }: Props) {
  if (platform === 'tiktok') {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
        <path d="M16.6 5.82c-.9-.8-1.4-1.94-1.4-3.32h-3.15v13.36c0 1.6-1.3 2.9-2.9 2.9a2.9 2.9 0 1 1 0-5.8c.28 0 .55.04.8.11V9.84a6.1 6.1 0 0 0-.8-.05 6.06 6.06 0 1 0 6.05 6.06V9.4a8.16 8.16 0 0 0 4.76 1.53V7.78a4.85 4.85 0 0 1-3.36-1.96Z" />
      </svg>
    )
  }
  if (platform === 'instagram') {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
      </svg>
    )
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <rect x="2" y="5" width="20" height="14" rx="4" fill="currentColor" />
      <path d="M10.5 9.5v5l4.5-2.5-4.5-2.5Z" fill="white" />
    </svg>
  )
}
