import { Document, Packer, Paragraph, HeadingLevel, TextRun } from 'docx'
import type { Account, Video } from '../types'
import { PLATFORM_LABELS, VIDEO_STATUS_LABELS } from '../types'

function accountLabel(account: Account) {
  return `${account.displayName} (${PLATFORM_LABELS[account.platform]})`
}

function hashtagsLine(label: string, hashtags: string[]) {
  const text = hashtags.length > 0 ? hashtags.map((h) => `#${h}`).join(' ') : '—'
  return new Paragraph({
    children: [new TextRun({ text: `${label} : `, bold: true }), new TextRun(text)],
    spacing: { after: 120 },
  })
}

function fieldParagraph(label: string, value: string) {
  return [
    new Paragraph({ children: [new TextRun({ text: label, bold: true })], spacing: { before: 200, after: 60 } }),
    new Paragraph({ text: value || '—', spacing: { after: 120 } }),
  ]
}

function videoSections(video: Video, accounts: Account[]) {
  const targetAccounts = video.accountIds
    .map((id) => accounts.find((a) => a.id === id))
    .filter((a): a is Account => Boolean(a))

  return [
    new Paragraph({ text: video.title || 'Sans titre', heading: HeadingLevel.HEADING_1, spacing: { after: 120 } }),
    new Paragraph({
      children: [
        new TextRun({ text: 'Statut : ', bold: true }),
        new TextRun(VIDEO_STATUS_LABELS[video.status]),
      ],
      spacing: { after: 60 },
    }),
    new Paragraph({
      children: [
        new TextRun({ text: 'Comptes cibles : ', bold: true }),
        new TextRun(targetAccounts.length > 0 ? targetAccounts.map(accountLabel).join(', ') : '—'),
      ],
      spacing: { after: 60 },
    }),
    new Paragraph({
      children: [
        new TextRun({ text: 'Date de publication planifiée : ', bold: true }),
        new TextRun(video.scheduledAt ? new Date(video.scheduledAt).toLocaleString('fr-FR') : '—'),
      ],
      spacing: { after: 60 },
    }),
    ...fieldParagraph('Hook (accroche)', video.hook),
    ...fieldParagraph('Script', video.script),
    ...fieldParagraph('Légende / description de publication', video.caption),
    hashtagsLine('Hashtags TikTok', video.hashtagsTiktok ?? []),
    hashtagsLine('Hashtags Reel', video.hashtagsReel ?? []),
    hashtagsLine('Hashtags YouTube', video.hashtagsYoutube ?? []),
    ...fieldParagraph('Notes internes', video.notes ?? ''),
  ]
}

function slugify(text: string) {
  return text
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

async function downloadDocx(doc: Document, filename: string) {
  const blob = await Packer.toBlob(doc)
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export async function exportVideoToDocx(video: Video, accounts: Account[]) {
  const doc = new Document({
    sections: [{ children: videoSections(video, accounts) }],
  })
  const filename = `${slugify(video.title) || 'video'}.docx`
  await downloadDocx(doc, filename)
}

export async function exportVideosToDocx(videos: Video[], accounts: Account[]) {
  if (videos.length === 0) return
  const children = videos.flatMap((video, index) => [
    ...videoSections(video, accounts),
    ...(index < videos.length - 1 ? [new Paragraph({ text: '', pageBreakBefore: false, border: { bottom: { color: 'CCCCCC', space: 1, style: 'single', size: 6 } } })] : []),
  ])
  const doc = new Document({ sections: [{ children }] })
  await downloadDocx(doc, `videos-${new Date().toISOString().slice(0, 10)}.docx`)
}
