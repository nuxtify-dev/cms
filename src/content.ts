import { defineRobotsSchema } from '@nuxtjs/robots/content'
import { defineSitemapSchema } from '@nuxtjs/sitemap/content'
import type { DefineSitemapSchemaOptions } from '@nuxtjs/sitemap/content'
// import { defineOgImageSchema } from 'nuxt-og-image/content'
import { defineSchemaOrgSchema } from 'nuxt-schema-org/content'
import { z } from 'zod'

export interface CreateSeoSchemaOptions {
  /**
   * Custom sitemap collection filter, or `false` to disable the default
   * draft and `publishedAt` sitemap filter.
   *
   * Note: `@nuxtjs/sitemap` serializes callbacks via `fn.toString()` into the
   * server bundle, so custom callbacks must be self-contained (no outer closures).
   */
  filter?: DefineSitemapSchemaOptions['filter'] | false
  /**
   * Optional `@nuxtjs/sitemap` `onUrl` callback for customizing generated sitemap URLs.
   */
  onUrl?: DefineSitemapSchemaOptions['onUrl']
  /**
   * Optional Zod instance override forwarded to `@nuxtjs/robots`, `@nuxtjs/sitemap`,
   * and `nuxt-schema-org` schema builders.
   */
  z?: typeof z
}

export const createSeoSchema = (name: string, options?: CreateSeoSchemaOptions) => {
  const zod = options?.z ?? z

  if (options?.filter === false) {
    globalThis.__sitemapCollectionFilters?.delete(name)
  }

  const filter = options?.filter === false
    ? undefined
    : (options?.filter ?? ((entry: Record<string, unknown>) => !entry.draft && (!entry.publishedAt || new Date(String(entry.publishedAt)).getTime() <= Date.now())))

  return zod.object({
    robots: defineRobotsSchema({ z: zod }),
    sitemap: defineSitemapSchema({
      z: zod,
      name,
      ...(filter ? { filter } : {}),
      ...(options?.onUrl ? { onUrl: options.onUrl } : {}),
    }),
    // ogImage: defineOgImageSchema(), TODO: enable ogImage
    schemaOrg: defineSchemaOrgSchema({ z: zod }),
  })
}

export const articleSchemaTypeEnum = z.enum([
  'Article',
  'BlogPosting',
  'NewsArticle',
  'TechArticle',
  'SocialMediaPosting',
])

export type ArticleSchemaType = z.infer<typeof articleSchemaTypeEnum>

export const imageSchema = z.object({
  src: z.string(),
  alt: z.string(),
})

export const pageSchema = z.object({
  publishedAt: z.union([z.string(), z.date()]),
  updatedAt: z.union([z.string(), z.date()]).optional(),
  overline: z.string().optional(),
  align: z.enum(['left', 'center', 'right']).optional(),
  showTitle: z.boolean().default(true),
  image: imageSchema.optional(),
  draft: z.boolean().default(false),
}).merge(createSeoSchema('pages'))

export const contributorSchema = z.object({
  name: z.string(),
  jobTitle: z.string().optional(),
  honorificSuffix: z.string().optional(),
  image: imageSchema.optional(),
  draft: z.boolean().default(false),
  socials: z.object({
    bluesky: z.string().optional(),
    facebook: z.string().optional(),
    instagram: z.string().optional(),
    github: z.string().optional(),
    linkedin: z.string().optional(),
    pinterest: z.string().optional(),
    tiktok: z.string().optional(),
    x: z.string().optional(),
    youtube: z.string().optional(),
    website: z.string().optional(),
  }).optional(),
}).merge(createSeoSchema('contributors'))

export const articleSchema = z.object({
  summary: z.string().max(250).optional(),
  publishedAt: z.union([z.string(), z.date()]),
  updatedAt: z.union([z.string(), z.date()]).optional(),
  author: z.string(), // slug of contributor
  image: imageSchema.optional(),
  draft: z.boolean().default(false),
  topics: z.array(z.string()).default([]).optional(),
  readTime: z.union([z.number(), z.string()]).optional(),
  toc: z.boolean().default(true),
  schemaType: articleSchemaTypeEnum.optional(),
}).merge(createSeoSchema('articles'))

export const topicSchema = z.object({
  image: imageSchema.optional(),
  draft: z.boolean().default(false),
}).merge(createSeoSchema('topics'))

export const noteSchema = z.object({
  publishedAt: z.union([z.string(), z.date()]),
  updatedAt: z.union([z.string(), z.date()]).optional(),
  author: z.string(), // slug of contributor
  image: imageSchema.optional(),
  draft: z.boolean().default(false),
  tags: z.array(z.string()).default([]).optional(),
  schemaType: articleSchemaTypeEnum.optional(),
}).merge(createSeoSchema('notes'))

export const docSchema = z.object({
  icon: z.string().optional(),
  publishedAt: z.union([z.string(), z.date()]).optional(),
  updatedAt: z.union([z.string(), z.date()]).optional(),
  image: imageSchema.optional(),
  toc: z.boolean().default(true),
  prevNext: z.boolean().default(true),
  lastUpdated: z.boolean().default(true),
  draft: z.boolean().default(false),
  schemaType: articleSchemaTypeEnum.optional(),
}).merge(createSeoSchema('docs'))
