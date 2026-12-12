import type { ModuleOptions as PagesModuleOptions, PagesEmailOptions } from '@nuxtify/pages'

export type ArticleSchemaType = 'Article' | 'BlogPosting' | 'NewsArticle' | 'TechArticle' | 'SocialMediaPosting'

export interface CmsEmailOptions extends PagesEmailOptions {
  reply?: string
}

export interface ContentReadTimeOptions {
  enabled?: boolean
  wordsPerMinute?: number
}

export interface ContentTocOptions {
  enabled?: boolean
  title?: string
}

export interface ArticlesContentOptions {
  enabled?: boolean
  routePrefix?: string
  title?: string
  subtitle?: string
  description?: string
  schemaType?: ArticleSchemaType
  readTime?: ContentReadTimeOptions
  toc?: ContentTocOptions
}

export interface NotesContentOptions {
  /**
   * Enable or disable `/notes` routes and sitemap entries (also controls `/tags`).
   * Defaults to `false`.
   */
  enabled?: boolean
  routePrefix?: string
  title?: string
  subtitle?: string
  description?: string
  schemaType?: ArticleSchemaType
}

export interface TopicsContentOptions {
  enabled?: boolean
  routePrefix?: string
  title?: string
  subtitle?: string
  description?: string
}

export interface ContributorsContentOptions {
  enabled?: boolean
  routePrefix?: string
  title?: string
  subtitle?: string
  description?: string
}

export interface TagsContentOptions {
  enabled?: boolean
  prependIcon?: string
  description?: string
}

export interface DocsPrevNextOptions {
  enabled?: boolean
}

export interface DocsLastUpdatedOptions {
  enabled?: boolean
  label?: string
}

export interface DocsContentOptions {
  enabled?: boolean
  routePrefix?: string
  title?: string
  description?: string
  schemaType?: ArticleSchemaType
  toc?: ContentTocOptions
  prevNext?: DocsPrevNextOptions
  lastUpdated?: DocsLastUpdatedOptions
}

export interface ContentOptions {
  /**
   * Collections that exclude items with a future `publishedAt` timestamp outside dev mode.
   * Defaults to `['articles', 'notes', 'pages', 'docs']`.
   * Set to `[]` to disable scheduled publishing, or include custom collection names.
   */
  scheduledCollections?: string[]
  articles?: ArticlesContentOptions
  notes?: NotesContentOptions
  topics?: TopicsContentOptions
  contributors?: ContributorsContentOptions
  tags?: TagsContentOptions
  docs?: DocsContentOptions
}

export interface CmsModuleOptions {
  /**
   * Email options
   */
  email?: CmsEmailOptions

  /**
   * Content options
   */
  content?: ContentOptions
}

export type ModuleOptions = Omit<PagesModuleOptions, keyof CmsModuleOptions> & CmsModuleOptions

/**
 * Resolved runtime articles content shape (matches `defaults.content.articles` merged via `defu`).
 */
export interface ResolvedArticlesContentConfig extends Required<Omit<ArticlesContentOptions, 'readTime' | 'toc'>> {
  readTime: Required<ContentReadTimeOptions>
  toc: Required<ContentTocOptions>
}

/**
 * Resolved runtime docs content shape (matches `defaults.content.docs` merged via `defu`).
 */
export interface ResolvedDocsContentConfig extends Required<Omit<DocsContentOptions, 'toc' | 'prevNext' | 'lastUpdated'>> {
  toc: Required<ContentTocOptions>
  prevNext: Required<DocsPrevNextOptions>
  lastUpdated: Required<DocsLastUpdatedOptions>
}

/**
 * Resolved runtime content shape (matches `defaults.content` with `scheduledCollections` normalized).
 */
export interface ResolvedContentConfig {
  /**
   * Collections that exclude items with a future `publishedAt` timestamp outside dev mode.
   * Defaults to `['articles', 'notes', 'pages', 'docs']`.
   * Set to `[]` to disable scheduled publishing, or include custom collection names.
   */
  scheduledCollections: string[]
  articles: ResolvedArticlesContentConfig
  notes: Required<NotesContentOptions>
  topics: Required<TopicsContentOptions>
  contributors: Required<ContributorsContentOptions>
  tags: Required<TagsContentOptions>
  docs: ResolvedDocsContentConfig
}
