export type Platform = 'tiktok' | 'instagram' | 'youtube_shorts'

export const PLATFORMS: Platform[] = ['tiktok', 'instagram', 'youtube_shorts']

export const PLATFORM_LABELS: Record<Platform, string> = {
  tiktok: 'TikTok',
  instagram: 'Instagram',
  youtube_shorts: 'YouTube Shorts',
}

export interface Account {
  id: string
  platform: Platform
  username: string
  displayName: string
  description: string
  profilePhoto?: string
  createdAt: string
}

export type VideoStatus = 'idea' | 'script' | 'ready' | 'scheduled' | 'published'

export const VIDEO_STATUSES: VideoStatus[] = ['idea', 'script', 'ready', 'scheduled', 'published']

export const VIDEO_STATUS_LABELS: Record<VideoStatus, string> = {
  idea: 'Idée',
  script: 'Script',
  ready: 'Prête',
  scheduled: 'Planifiée',
  published: 'Publiée',
}

export interface Video {
  id: string
  title: string
  hook: string
  script: string
  caption: string
  hashtagsTiktok: string[]
  hashtagsReel: string[]
  hashtagsYoutube: string[]
  thumbnail?: string
  accountIds: string[]
  status: VideoStatus
  scheduledAt?: string
  notes?: string
  createdAt: string
  updatedAt: string
}
