import type { defineCollection } from '@nuxt/content'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { z } from 'zod'
import * as contentModule from '@nuxtify/cms/content'
import {
  articleSchema,
  articleSchemaTypeEnum,
  contributorSchema,
  createSeoSchema,
  docSchema,
  imageSchema,
  noteSchema,
  pageSchema,
  topicSchema,
} from '@nuxtify/cms/content'
import type { ArticleSchemaType, CreateSeoSchemaOptions } from '@nuxtify/cms/content'

describe('@nuxtify/cms/content subpath export', () => {
  afterEach(() => {
    vi.useRealTimers()
    globalThis.__sitemapCollectionFilters?.delete('episodes')
    globalThis.__sitemapCollectionFilters?.delete('unfiltered')
    globalThis.__sitemapCollectionFilters?.delete('custom')
    globalThis.__sitemapCollectionOnUrlFns?.delete('custom')
  })

  it('exports createSeoSchema and all content schemas without legacy seoSchema', () => {
    expect('seoSchema' in contentModule).toBe(false)
    expect(typeof createSeoSchema).toBe('function')

    const exported = {
      articleSchema,
      articleSchemaTypeEnum,
      contributorSchema,
      docSchema,
      imageSchema,
      noteSchema,
      pageSchema,
      topicSchema,
    }

    for (const schema of Object.values(exported)) {
      expect(schema).toBeDefined()
      expect(typeof schema.safeParse).toBe('function')
    }
  })

  it('registers sitemap filters for all built-in collections', () => {
    const builtInCollections = ['pages', 'contributors', 'articles', 'topics', 'notes', 'docs']

    for (const collection of builtInCollections) {
      const filter = globalThis.__sitemapCollectionFilters?.get(collection)
      expect(typeof filter).toBe('function')
    }
  })

  it('filters drafts, future-dated, and invalid publishedAt entries in the default sitemap filter', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-11-29T14:00:00.000Z'))

    createSeoSchema('episodes')
    const filter = globalThis.__sitemapCollectionFilters?.get('episodes')
    expect(filter).toBeTypeOf('function')

    // Verify the callback is self-contained (serializable by @nuxtjs/sitemap with no closures)
    const serializedFilter = new Function(`return (${filter!.toString()})`)() as (entry: Record<string, unknown>) => boolean

    expect(serializedFilter({ draft: false })).toBe(true)
    expect(serializedFilter({ draft: false, publishedAt: '2026-11-29T14:00:00.000Z' })).toBe(true)
    expect(serializedFilter({ draft: false, publishedAt: '2026-11-29T18:00:00+05:00' })).toBe(true) // 13:00Z
    expect(serializedFilter({ draft: false, publishedAt: new Date('2026-11-29T13:59:59.000Z') })).toBe(true)

    expect(serializedFilter({ draft: true })).toBe(false)
    expect(serializedFilter({ draft: true, publishedAt: '2026-01-01T00:00:00.000Z' })).toBe(false)
    expect(serializedFilter({ draft: false, publishedAt: '2026-11-29T14:00:01.000Z' })).toBe(false)
    expect(serializedFilter({ draft: false, publishedAt: '2026-11-29T10:00:00-05:00' })).toBe(false) // 15:00Z
    expect(serializedFilter({ draft: false, publishedAt: 'not-a-date' })).toBe(false)
  })

  it('supports CreateSeoSchemaOptions overrides for filter, onUrl, and z', () => {
    // Disabling the default filter clears/omits registration
    createSeoSchema('unfiltered')
    expect(globalThis.__sitemapCollectionFilters?.has('unfiltered')).toBe(true)

    const disabledOptions: CreateSeoSchemaOptions = { filter: false }
    const unfilteredSchema = createSeoSchema('unfiltered', disabledOptions)
    expect(typeof unfilteredSchema.safeParse).toBe('function')
    expect(globalThis.__sitemapCollectionFilters?.has('unfiltered')).toBe(false)

    // Custom filter, onUrl, and z passthrough
    const customFilter = (entry: Record<string, unknown>) => entry.featured === true
    const customOnUrl = (url: Record<string, unknown>) => {
      url.priority = 0.8
    }

    const customSchema = createSeoSchema('custom', {
      z,
      filter: customFilter,
      onUrl: customOnUrl,
    })

    expect(globalThis.__sitemapCollectionFilters?.get('custom')).toBe(customFilter)
    expect(globalThis.__sitemapCollectionOnUrlFns?.get('custom')).toBe(customOnUrl)
    expect(customSchema.parse({ robots: false, sitemap: { loc: '/custom/1' } })).toEqual({
      robots: false,
      sitemap: { loc: '/custom/1' },
    })
  })

  it('parses valid frontmatter with defaults and is type-compatible with defineCollection', () => {
    const schemaType: ArticleSchemaType = 'Article'

    type CollectionSchema = Parameters<typeof defineCollection>[0]['schema']
    const collectionSchemas: CollectionSchema[] = [
      pageSchema,
      contributorSchema,
      articleSchema,
      topicSchema,
      noteSchema,
      docSchema,
    ]
    expect(collectionSchemas).toHaveLength(6)

    const parsedPage = pageSchema.parse({
      publishedAt: '2026-01-01',
    })
    expect(parsedPage.showTitle).toBe(true)
    expect(parsedPage.draft).toBe(false)

    const parsedArticle = articleSchema.parse({
      publishedAt: '2026-01-01',
      author: 'jane-doe',
      schemaType,
    })
    expect(parsedArticle.toc).toBe(true)
    expect(parsedArticle.draft).toBe(false)
    expect(parsedArticle.schemaType).toBe('Article')

    const parsedDoc = docSchema.parse({})
    expect(parsedDoc.toc).toBe(true)
    expect(parsedDoc.prevNext).toBe(true)
    expect(parsedDoc.lastUpdated).toBe(true)
    expect(parsedDoc.draft).toBe(false)

    const parsedDocOptOut = docSchema.parse({ lastUpdated: false })
    expect(parsedDocOptOut.lastUpdated).toBe(false)
  })
})
