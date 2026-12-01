import type { defineCollection } from '@nuxt/content'
import { describe, expect, it } from 'vitest'
import {
  articleSchema,
  articleSchemaTypeEnum,
  contributorSchema,
  docSchema,
  imageSchema,
  noteSchema,
  pageSchema,
  seoSchema,
  topicSchema,
} from '@nuxtify/cms/content'
import type { ArticleSchemaType } from '@nuxtify/cms/content'

describe('@nuxtify/cms/content subpath export', () => {
  it('exports all content schemas for downstream content.config.ts usage', () => {
    const exported = {
      articleSchema,
      articleSchemaTypeEnum,
      contributorSchema,
      docSchema,
      imageSchema,
      noteSchema,
      pageSchema,
      seoSchema,
      topicSchema,
    }

    for (const schema of Object.values(exported)) {
      expect(schema).toBeDefined()
      expect(typeof schema.safeParse).toBe('function')
    }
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
    expect(parsedDoc.draft).toBe(false)
  })
})
