import type { ModuleOptions as PagesModuleOptions } from '@nuxtify/pages'

export type ArticleSchemaType = 'Article' | 'BlogPosting' | 'NewsArticle' | 'TechArticle' | 'SocialMediaPosting'

export interface CmsModuleOptions {
  /**
   * Email options
   */
  email?: NonNullable<PagesModuleOptions['email']> & {
    reply?: string
  }

  /**
   * Content options
   */
  content?: {
    /**
     * Collections that exclude items with a future `publishedAt` timestamp outside dev mode.
     * Defaults to `['articles', 'notes', 'pages', 'docs']`.
     * Set to `[]` to disable scheduled publishing, or include custom collection names.
     */
    scheduledCollections?: string[]
    articles?: {
      enabled?: boolean
      routePrefix?: string
      title?: string
      subtitle?: string
      description?: string
      schemaType?: ArticleSchemaType
      readTime?: {
        enabled?: boolean
        wordsPerMinute?: number
      }
      toc?: {
        enabled?: boolean
        title?: string
      }
    }
    notes?: {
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
    topics?: {
      enabled?: boolean
      routePrefix?: string
      title?: string
      subtitle?: string
      description?: string
    }
    contributors?: {
      enabled?: boolean
      routePrefix?: string
      title?: string
      subtitle?: string
      description?: string
    }
    tags?: {
      enabled?: boolean
      prependIcon?: string
      description?: string
    }
    docs?: {
      enabled?: boolean
      routePrefix?: string
      title?: string
      description?: string
      schemaType?: ArticleSchemaType
      toc?: {
        enabled?: boolean
        title?: string
      }
      prevNext?: {
        enabled?: boolean
      }
      lastUpdated?: {
        enabled?: boolean
        label?: string
      }
    }
  }
}

export type ModuleOptions = Omit<PagesModuleOptions, keyof CmsModuleOptions> & CmsModuleOptions
