import { existsSync } from 'node:fs'
import {
  addComponentsDir,
  addImportsDir,
  addPlugin,
  createResolver,
  defineNuxtModule,
  extendPages,
} from '@nuxt/kit'
import type { NuxtifyConfig, NuxtifyContentConfig, NuxtifyEmailConfig } from '@nuxt/schema'
import { defu } from 'defu'
import { name, version } from '../package.json'
import { applyContentSitemapMeta, normalizePrefix } from './runtime/utils/routes'
import { DEFAULT_SCHEDULED_COLLECTIONS } from './runtime/utils/scheduling'
import { removeNuxtifyPagesDynamicSlug, unshiftPageIfMissing } from './utils/pages'

// Types
import type { ContentOptions, ModuleOptions, ResolvedContentConfig } from './types/module'

export type {
  ArticlesContentOptions,
  ArticleSchemaType,
  CmsEmailOptions,
  CmsModuleOptions,
  ContentOptions,
  ContentReadTimeOptions,
  ContentTocOptions,
  ContributorsContentOptions,
  DocsContentOptions,
  DocsLastUpdatedOptions,
  DocsPrevNextOptions,
  Link,
  ModuleOptions,
  NavigationItem,
  NotesContentOptions,
  PageModuleOptions,
  ResolvedArticlesContentConfig,
  ResolvedContentConfig,
  ResolvedDocsContentConfig,
  TagsContentOptions,
  TitledLinks,
  TopicsContentOptions,
} from './types/module'
export type {
  NuxtifyConfig,
  NuxtifyConfigInput,
  NuxtifyContentConfig,
  NuxtifyContentOptions,
  NuxtifyEmailConfig,
  NuxtifyEmailOptions,
} from '@nuxt/schema'

/* eslint-disable @typescript-eslint/no-empty-object-type */
declare module '@nuxt/schema' {
  /** Augmentable content input shape (for `app.config.ts` / `defineAppConfig`). */
  interface NuxtifyContentOptions extends ContentOptions {}

  interface NuxtifyEmailOptions {
    reply?: string
  }

  interface NuxtifyConfigInput {
    content?: NuxtifyContentOptions
  }

  /** Augmentable resolved runtime content shape. */
  interface NuxtifyContentConfig extends ResolvedContentConfig {}

  interface NuxtifyEmailConfig {
    reply: string
  }

  interface NuxtifyConfig {
    content: NuxtifyContentConfig
  }
}
/* eslint-enable @typescript-eslint/no-empty-object-type */

export default defineNuxtModule<ModuleOptions>().with({
  meta: {
    name,
    version,
    configKey: 'nuxtifyCms',
    compatibility: {
      nuxt: '>=4.0.0',
    },
  },
  moduleDependencies: {
    '@nuxtify/pages': {
      version: '>=0.9.0',
    },
    '@nuxtjs/seo': {
      version: '>=5.1.3',
      defaults: {
        ogImage: {
          enabled: false,
        },
      },
    },
    '@nuxt/content': {
      version: '>=3.14.0',
      defaults: {
        renderer: {
          anchorLinks: false,
        },
      },
    },
  },
  defaults: {
    email: {
      reply: '',
    },
    content: {
      scheduledCollections: undefined as string[] | undefined,
      articles: {
        enabled: true,
        routePrefix: '/articles',
        title: 'Articles',
        subtitle: 'Long, in-depth posts.',
        description: '',
        schemaType: 'Article',
        readTime: {
          enabled: true,
          // Same as Ghost: https://docs.ghost.org/themes/helpers/utility/reading_time
          wordsPerMinute: 275,
        },
        toc: {
          enabled: true,
          title: 'On this page',
        },
      },
      notes: {
        enabled: false,
        routePrefix: '/notes',
        title: 'Notes',
        subtitle: 'Short updates, thoughts, and links.',
        description: '',
        schemaType: 'BlogPosting',
      },
      topics: {
        enabled: true,
        routePrefix: '/topics',
        title: 'Topics',
        subtitle: 'Explore posts by category.',
        description: '',
      },
      contributors: {
        enabled: true,
        routePrefix: '/contributors',
        title: 'Contributors',
        subtitle: 'The wonderful humans who make this website possible.',
        description: '',
      },
      tags: {
        enabled: true,
        prependIcon: '',
        description: '',
      },
      docs: {
        enabled: true,
        routePrefix: '/docs',
        title: 'Docs',
        description: '',
        schemaType: 'TechArticle',
        toc: {
          enabled: true,
          title: 'On this page',
        },
        prevNext: {
          enabled: true,
        },
        lastUpdated: {
          enabled: true,
          label: 'Last updated',
        },
      },
    },
  } satisfies {
    email: Pick<NuxtifyEmailConfig, 'reply'>
    content: Omit<NuxtifyContentConfig, 'scheduledCollections'> & {
      scheduledCollections: string[] | undefined
    }
  },
  setup(_options, _nuxt) {
    const { resolve } = createResolver(import.meta.url)

    const articlesPrefix = normalizePrefix(_options.content?.articles?.routePrefix, '/articles')
    const notesPrefix = normalizePrefix(_options.content?.notes?.routePrefix, '/notes')
    const topicsPrefix = normalizePrefix(_options.content?.topics?.routePrefix, '/topics')
    const contributorsPrefix = normalizePrefix(_options.content?.contributors?.routePrefix, '/contributors')
    const docsPrefix = normalizePrefix(_options.content?.docs?.routePrefix, '/docs')

    const articlesEnabled = _options.content?.articles?.enabled !== false
    const notesEnabled = _options.content?.notes?.enabled === true
    const topicsEnabled = _options.content?.topics?.enabled !== false
    const contributorsEnabled = _options.content?.contributors?.enabled !== false
    const tagsEnabled = _options.content?.tags?.enabled !== false && notesEnabled
    const docsEnabled = _options.content?.docs?.enabled !== false

    // Resolve scheduledCollections without `defu` concatenating arrays, so explicit `[]` or custom lists replace defaults cleanly
    const existingAppScheduled = _nuxt.options.appConfig.nuxtify?.content?.scheduledCollections
    const scheduledCollections = Array.isArray(existingAppScheduled)
      ? existingAppScheduled
      : Array.isArray(_options.content?.scheduledCollections)
        ? _options.content.scheduledCollections
        : [...DEFAULT_SCHEDULED_COLLECTIONS]

    // Expose module options to app config with normalized route prefixes
    const appNuxtifyConfig = defu(
      _nuxt.options.appConfig.nuxtify || {},
      {
        ..._options,
        content: {
          ..._options.content,
          articles: {
            ..._options.content?.articles,
            enabled: articlesEnabled,
            routePrefix: articlesPrefix,
          },
          notes: {
            ..._options.content?.notes,
            enabled: notesEnabled,
            routePrefix: notesPrefix,
          },
          topics: {
            ..._options.content?.topics,
            enabled: topicsEnabled,
            routePrefix: topicsPrefix,
          },
          contributors: {
            ..._options.content?.contributors,
            enabled: contributorsEnabled,
            routePrefix: contributorsPrefix,
          },
          tags: {
            ..._options.content?.tags,
            enabled: tagsEnabled,
          },
          docs: {
            ..._options.content?.docs,
            enabled: docsEnabled,
            routePrefix: docsPrefix,
          },
        },
      },
    ) as NuxtifyConfig
    appNuxtifyConfig.content.scheduledCollections = scheduledCollections
    _nuxt.options.appConfig.nuxtify = appNuxtifyConfig

    // Ensure Nitro server TypeScript project loads @nuxtify/cms's NuxtifyConfig augmentations
    const moduleTypesPath = existsSync(resolve('./types.d.mts'))
      ? resolve('./types.d.mts')
      : resolve('./module.ts')
    _nuxt.hook('nitro:prepare:types', ({ references }) => {
      references.push({ path: moduleTypesPath })
    })

    // Exclude disabled routes from sitemap
    const sitemapExcludes: string[] = []
    if (!articlesEnabled) {
      sitemapExcludes.push(articlesPrefix, `${articlesPrefix}/**`)
    }
    if (!notesEnabled) {
      sitemapExcludes.push(notesPrefix, `${notesPrefix}/**`)
    }
    if (!topicsEnabled) {
      sitemapExcludes.push(topicsPrefix, `${topicsPrefix}/**`)
    }
    if (!contributorsEnabled) {
      sitemapExcludes.push(contributorsPrefix, `${contributorsPrefix}/**`)
    }
    if (!tagsEnabled) {
      sitemapExcludes.push('/tags', '/tags/**')
    }
    if (!docsEnabled) {
      sitemapExcludes.push(docsPrefix, `${docsPrefix}/**`)
    }

    if (sitemapExcludes.length > 0) {
      const nuxtOptions = _nuxt.options as unknown as Record<string, unknown>
      if (nuxtOptions.sitemap !== false) {
        const sitemapConfig = (nuxtOptions.sitemap && typeof nuxtOptions.sitemap === 'object')
          ? (nuxtOptions.sitemap as { exclude?: string[] })
          : {}
        const existingExclude = Array.isArray(sitemapConfig.exclude)
          ? sitemapConfig.exclude
          : []
        sitemapConfig.exclude = Array.from(new Set([...existingExclude, ...sitemapExcludes]))
        nuxtOptions.sitemap = sitemapConfig
      }
    }

    // Normalize parsed content publishedAt UTC timestamps and sitemap/robots metadata for drafts, disabled collections, and custom route prefixes
    _nuxt.hook('content:file:afterParse', (ctx) => {
      applyContentSitemapMeta({
        collectionName: ctx.collection.name,
        content: ctx.content,
        isDev: _nuxt.options.dev,
        collections: {
          articles: { enabled: articlesEnabled, routePrefix: articlesPrefix },
          notes: { enabled: notesEnabled, routePrefix: notesPrefix },
          topics: { enabled: topicsEnabled, routePrefix: topicsPrefix },
          contributors: { enabled: contributorsEnabled, routePrefix: contributorsPrefix },
          docs: { enabled: docsEnabled, routePrefix: docsPrefix },
        },
      })
    })

    // Components
    addComponentsDir({
      path: resolve('./runtime/components'),
      ignore: ['mdc/**'],
    })
    addComponentsDir({
      path: resolve('./runtime/components/mdc'),
      pathPrefix: false,
      prefix: '',
      global: true,
    }, { prepend: true })

    const runtimeImportDirs = [
      `${resolve('./runtime/composables')}/`,
      `${resolve('./runtime/utils')}/`,
    ]

    // Composables
    addImportsDir(resolve('./runtime/composables'))

    // Utils
    addImportsDir(resolve('./runtime/utils'))

    // Lower module import priority so layers and host app overrides always win
    _nuxt.hook('imports:extend', (imports) => {
      for (const imp of imports) {
        if (runtimeImportDirs.some(dir => imp.from.startsWith(dir))) {
          imp.priority = -10
        }
      }
    })

    // Plugins
    addPlugin(resolve('./runtime/plugins/brandFallback'))

    // Pages
    extendPages((pages) => {
      // Remove @nuxtify/pages placeholder slug route if it ran before @nuxtify/cms
      removeNuxtifyPagesDynamicSlug(pages)

      unshiftPageIfMissing(pages, {
        name: 'slug',
        path: '/:slug?',
        file: resolve('./runtime/pages/[...slug].vue'),
      })
      if (articlesEnabled) {
        unshiftPageIfMissing(pages, {
          name: 'articles',
          path: articlesPrefix,
          file: resolve('./runtime/pages/articles/index.vue'),
        })
        unshiftPageIfMissing(pages, {
          name: 'articles-slug',
          path: `${articlesPrefix}/:slug`,
          file: resolve('./runtime/pages/articles/[slug].vue'),
        })
      }
      if (notesEnabled) {
        unshiftPageIfMissing(pages, {
          name: 'notes',
          path: notesPrefix,
          file: resolve('./runtime/pages/notes/index.vue'),
        })
        unshiftPageIfMissing(pages, {
          name: 'notes-slug',
          path: `${notesPrefix}/:slug`,
          file: resolve('./runtime/pages/notes/[slug].vue'),
        })
      }
      if (tagsEnabled) {
        unshiftPageIfMissing(pages, {
          name: 'tags-slug',
          path: '/tags/:slug',
          file: resolve('./runtime/pages/tags/[slug].vue'),
        })
      }
      if (topicsEnabled) {
        unshiftPageIfMissing(pages, {
          name: 'topics',
          path: topicsPrefix,
          file: resolve('./runtime/pages/topics/index.vue'),
        })
        unshiftPageIfMissing(pages, {
          name: 'topics-slug',
          path: `${topicsPrefix}/:slug`,
          file: resolve('./runtime/pages/topics/[slug].vue'),
        })
      }
      if (contributorsEnabled) {
        unshiftPageIfMissing(pages, {
          name: 'contributors',
          path: contributorsPrefix,
          file: resolve('./runtime/pages/contributors/index.vue'),
        })
        unshiftPageIfMissing(pages, {
          name: 'contributors-slug',
          path: `${contributorsPrefix}/:slug`,
          file: resolve('./runtime/pages/contributors/[slug].vue'),
        })
      }

      if (docsEnabled) {
        unshiftPageIfMissing(pages, {
          name: 'docs',
          path: `${docsPrefix}/:slug(.*)*`,
          file: resolve('./runtime/pages/docs/[...slug].vue'),
        })
      }
    })

    // Also strip @nuxtify/pages placeholder slug route if an older @nuxtify/pages registered it after @nuxtify/cms
    _nuxt.hook('pages:resolved', (pages) => {
      removeNuxtifyPagesDynamicSlug(pages)
    })
  },
})
