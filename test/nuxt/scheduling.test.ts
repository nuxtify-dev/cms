import { describe, expect, it } from 'vitest'
import { applyContentSitemapMeta } from '../../src/runtime/utils/routes'
import {
  DEFAULT_SCHEDULED_COLLECTIONS,
  isScheduledFuture,
  normalizePublishedAtUtc,
  parsePublishedAt,
  shouldFilterScheduledCollection,
} from '../../src/runtime/utils/scheduling'

describe('scheduling utilities', () => {
  describe('normalizePublishedAtUtc', () => {
    it('normalizes ISO strings across UTC, positive/negative offsets, date-only strings, and Date objects', () => {
      expect(normalizePublishedAtUtc('2026-11-29T19:10:02Z')).toBe('2026-11-29T19:10:02.000Z')
      expect(normalizePublishedAtUtc('2026-11-29T18:00:00+05:00')).toBe('2026-11-29T13:00:00.000Z')
      expect(normalizePublishedAtUtc('2026-11-29T18:00:00-05:00')).toBe('2026-11-29T23:00:00.000Z')
      expect(normalizePublishedAtUtc('2026-11-29')).toBe('2026-11-29T00:00:00.000Z')
      expect(normalizePublishedAtUtc(new Date('2026-11-29T14:00:00Z'))).toBe('2026-11-29T14:00:00.000Z')
    })

    it('returns undefined for missing, empty, or invalid inputs', () => {
      expect(normalizePublishedAtUtc(undefined)).toBeUndefined()
      expect(normalizePublishedAtUtc(null)).toBeUndefined()
      expect(normalizePublishedAtUtc('')).toBeUndefined()
      expect(normalizePublishedAtUtc('   ')).toBeUndefined()
      expect(normalizePublishedAtUtc('not-a-date')).toBeUndefined()
      expect(normalizePublishedAtUtc(new Date('invalid'))).toBeUndefined()
      expect(parsePublishedAt(12345)).toBeNull()
    })

    it('produces canonical UTC strings where lexicographical <= matches exact UTC epoch order', () => {
      const nowIso = '2026-11-29T14:00:00.000Z'
      // 18:00+05:00 is 13:00Z (already live at 14:00Z)
      const pastPositiveOffset = normalizePublishedAtUtc('2026-11-29T18:00:00+05:00')!
      // 10:00-05:00 is 15:00Z (still in the future at 14:00Z)
      const futureNegativeOffset = normalizePublishedAtUtc('2026-11-29T10:00:00-05:00')!

      expect(pastPositiveOffset <= nowIso).toBe(true)
      expect(futureNegativeOffset <= nowIso).toBe(false)
    })
  })

  describe('isScheduledFuture', () => {
    const now = new Date('2026-11-29T14:00:00.000Z')

    it('evaluates future vs past/present across timezones', () => {
      expect(isScheduledFuture('2026-11-29T14:00:01Z', now)).toBe(true)
      expect(isScheduledFuture('2026-11-29T10:00:00-05:00', now)).toBe(true) // 15:00Z
      expect(isScheduledFuture('2026-11-29T14:00:00Z', now)).toBe(false)
      expect(isScheduledFuture('2026-11-29T18:00:00+05:00', now)).toBe(false) // 13:00Z
      expect(isScheduledFuture(undefined, now)).toBe(false)
      expect(isScheduledFuture('invalid', now)).toBe(false)
    })
  })

  describe('shouldFilterScheduledCollection', () => {
    it('uses defaults, respects configured lists including empty [], and honors per-call overrides', () => {
      expect(DEFAULT_SCHEDULED_COLLECTIONS).toEqual(['articles', 'notes', 'pages', 'docs'])

      expect(shouldFilterScheduledCollection('articles')).toBe(true)
      expect(shouldFilterScheduledCollection('docs')).toBe(true)
      expect(shouldFilterScheduledCollection('contributors')).toBe(false)
      expect(shouldFilterScheduledCollection('topics')).toBe(false)

      expect(shouldFilterScheduledCollection('articles', [])).toBe(false)
      expect(shouldFilterScheduledCollection('episodes', ['articles', 'episodes'])).toBe(true)
      expect(shouldFilterScheduledCollection('notes', ['articles', 'episodes'])).toBe(false)

      expect(shouldFilterScheduledCollection('articles', ['articles'], false)).toBe(false)
      expect(shouldFilterScheduledCollection('episodes', [], true)).toBe(true)
    })
  })

  describe('applyContentSitemapMeta scheduled publishing integration', () => {
    const collections = {
      articles: { enabled: true, routePrefix: '/posts' },
      notes: { enabled: true, routePrefix: '/notes' },
      docs: { enabled: true, routePrefix: '/docs' },
      contributors: { enabled: true, routePrefix: '/contributors' },
    }

    it('normalizes future publishedAt to UTC ISO-8601 while preserving sitemap.loc and robots for runtime filtering', () => {
      const futureArticle: Record<string, unknown> = {
        stem: 'articles/upcoming',
        path: '/articles/upcoming',
        publishedAt: '2026-11-29T10:00:00-05:00', // 15:00Z
        draft: false,
      }
      applyContentSitemapMeta({
        collectionName: 'articles',
        content: futureArticle,
        isDev: false,
        collections,
      })

      expect(futureArticle.publishedAt).toBe('2026-11-29T15:00:00.000Z')
      expect(futureArticle.sitemap).toEqual({ loc: '/posts/upcoming' })
      expect(futureArticle.robots).toBeUndefined()
    })

    it('keeps already-published items with positive UTC offsets and docs without publishedAt visible', () => {
      const liveArticle: Record<string, unknown> = {
        stem: 'articles/live',
        path: '/articles/live',
        publishedAt: '2026-11-29T18:00:00+05:00', // 13:00Z
        draft: false,
      }
      applyContentSitemapMeta({
        collectionName: 'articles',
        content: liveArticle,
        isDev: false,
        collections,
      })

      expect(liveArticle.publishedAt).toBe('2026-11-29T13:00:00.000Z')
      expect(liveArticle.sitemap).toEqual({ loc: '/posts/live' })
      expect(liveArticle.robots).toBeUndefined()

      const undatedDoc: Record<string, unknown> = {
        stem: 'docs/1.getting-started/1.intro',
        path: '/docs/getting-started/intro',
        draft: false,
      }
      applyContentSitemapMeta({
        collectionName: 'docs',
        content: undatedDoc,
        isDev: false,
        collections,
      })

      expect(undatedDoc.sitemap).toEqual({ loc: '/docs/getting-started/intro' })
      expect(undatedDoc.robots).toBeUndefined()
    })

    it('still excludes drafts outside dev mode while keeping drafts visible in dev', () => {
      const prodDraft: Record<string, unknown> = {
        stem: 'articles/draft-post',
        path: '/articles/draft-post',
        publishedAt: '2026-11-29T12:00:00Z',
        draft: true,
      }
      applyContentSitemapMeta({
        collectionName: 'articles',
        content: prodDraft,
        isDev: false,
        collections,
      })
      expect(prodDraft.publishedAt).toBe('2026-11-29T12:00:00.000Z')
      expect(prodDraft.sitemap).toBe(false)
      expect(prodDraft.robots).toBe(false)

      const devDraft: Record<string, unknown> = {
        stem: 'articles/draft-preview',
        path: '/articles/draft-preview',
        publishedAt: '2026-12-01T12:00:00Z',
        draft: true,
      }
      applyContentSitemapMeta({
        collectionName: 'articles',
        content: devDraft,
        isDev: true,
        collections,
      })
      expect(devDraft.publishedAt).toBe('2026-12-01T12:00:00.000Z')
      expect(devDraft.sitemap).toEqual({ loc: '/posts/draft-preview' })
      expect(devDraft.robots).toBeUndefined()
    })
  })
})
