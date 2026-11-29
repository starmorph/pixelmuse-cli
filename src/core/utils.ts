const GALLERY_ORIGIN = 'https://www.pixelmuse.studio'

/**
 * Slug for a public image page. Matches `generateSlug` in pixelmuse.studio
 * (`lib/utils/seo-utils.ts`): the page looks up the image by the 8-character
 * id prefix at the end of the slug.
 */
export function generationSlug(prompt: string, id: string): string {
  const source = prompt.trim() === '' ? 'untitled-image' : prompt
  let slug = source
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .trim()
    .substring(0, 80)

  if (slug === '') slug = 'untitled-image'
  return `${slug}-${id.substring(0, 8)}`
}

/** Browser URL for a generation. The site has no `/g/:id` route. */
export function generationPageUrl(prompt: string, id: string): string {
  return `${GALLERY_ORIGIN}/images/${generationSlug(prompt, id)}`
}

/** Human-readable relative time string */
export function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 60) return 'just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`
  return date.toLocaleDateString()
}
