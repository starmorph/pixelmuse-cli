import { describe, it, expect, vi, afterEach } from 'vitest'
import { generationPageUrl, generationSlug, timeAgo } from './utils.js'

describe('generationPageUrl', () => {
  const id = '200a1e09-1111-4222-8333-444444444444'

  it('points at /images and ends with the id prefix the site looks up', () => {
    const url = generationPageUrl('A cinematic cat', id)
    expect(url).toBe('https://www.pixelmuse.studio/images/a-cinematic-cat-200a1e09')
    expect(generationSlug('A cinematic cat', id).split('-').at(-1)).toBe('200a1e09')
  })

  it('strips punctuation the same way the website slug does', () => {
    expect(generationSlug('PixelMuse AI: "hello, world!"', id)).toBe(
      'pixelmuse-ai-hello-world-200a1e09',
    )
  })

  it('uses a fallback slug when the prompt has no url-safe words', () => {
    expect(generationSlug('!!!', id)).toBe('untitled-image-200a1e09')
    expect(generationSlug('   ', id)).toBe('untitled-image-200a1e09')
  })

  it('keeps the id prefix as the final segment after the 80-character cut', () => {
    const prompt = 'premium modern logo for a creative ai design brand called pixelmuse '.repeat(4)
    const slug = generationSlug(prompt, id)
    expect(slug.endsWith('-200a1e09')).toBe(true)
    expect(slug.split('-').filter((part) => part.length > 0).at(-1)).toBe('200a1e09')
  })
})

describe('timeAgo', () => {
  afterEach(() => vi.useRealTimers())

  it('returns "just now" for < 60 seconds', () => {
    vi.useFakeTimers({ now: new Date('2025-01-01T12:01:00Z') })
    expect(timeAgo(new Date('2025-01-01T12:00:30Z'))).toBe('just now')
  })

  it('returns minutes for < 1 hour', () => {
    vi.useFakeTimers({ now: new Date('2025-01-01T12:30:00Z') })
    expect(timeAgo(new Date('2025-01-01T12:00:00Z'))).toBe('30m ago')
  })

  it('returns hours for < 1 day', () => {
    vi.useFakeTimers({ now: new Date('2025-01-01T15:00:00Z') })
    expect(timeAgo(new Date('2025-01-01T12:00:00Z'))).toBe('3h ago')
  })

  it('returns days for < 1 week', () => {
    vi.useFakeTimers({ now: new Date('2025-01-04T12:00:00Z') })
    expect(timeAgo(new Date('2025-01-01T12:00:00Z'))).toBe('3d ago')
  })

  it('returns locale date string for > 1 week', () => {
    vi.useFakeTimers({ now: new Date('2025-02-01T12:00:00Z') })
    const result = timeAgo(new Date('2025-01-01T12:00:00Z'))
    expect(result).not.toContain('ago')
    expect(result).not.toBe('just now')
  })
})
