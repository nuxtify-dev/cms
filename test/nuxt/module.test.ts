import type { Nuxt, NuxtPage } from '@nuxt/schema'
import { describe, expect, it } from 'vitest'
import { createResolver, runWithNuxtContext } from '@nuxt/kit'
import cmsModule from '../../src/module'
import type { ModuleOptions } from '../../src/types/module'

interface MockNuxtOptions {
  plugins?: unknown[]
  appConfig: {
    nuxtify?: {
      content?: {
        scheduledCollections?: string[]
        articles?: { enabled?: boolean }
        notes?: { enabled?: boolean }
        topics?: { enabled?: boolean }
        contributors?: { enabled?: boolean }
        tags?: { enabled?: boolean }
        docs?: { enabled?: boolean, routePrefix?: string }
      }
    }
  }
  sitemap: {
    exclude?: string[]
  }
  buildDir: string
  [key: string]: unknown
}

interface MockImport {
  name: string
  as?: string
  from: string
  priority?: number
}

interface MockNitroTypesOptions {
  references: Array<{ path?: string, types?: string }>
  declarations: string[]
}

interface AfterParsePayload {
  collection: { name: string }
  content: Record<string, unknown>
}

interface MockNuxt {
  version: string
  options: MockNuxtOptions
  hook: (name: string, cb: (arg: never) => void) => void
  callHook: () => Promise<void>
}

type ModuleRunner = (options: ModuleOptions, nuxt: Nuxt) => Promise<unknown>
const runModule = (options: ModuleOptions, nuxt: Nuxt) =>
  runWithNuxtContext(nuxt, () => (cmsModule as unknown as ModuleRunner)(options, nuxt))

describe('cms module enabled flags and sitemap exclusions', () => {
  const createMockNuxt = (
    customOptions: Partial<MockNuxtOptions> = {},
    imports: MockImport[] = [],
    initialPages: NuxtPage[] = [],
  ) => {
    const pages: NuxtPage[] = [...initialPages]
    const componentDirs: unknown[] = []
    const afterParseHooks: Array<(ctx: AfterParsePayload) => void> = []
    const pagesResolvedHooks: Array<(pages: NuxtPage[]) => void> = []
    const nitroTypes: MockNitroTypesOptions = {
      references: [],
      declarations: [],
    }
    const nuxt: MockNuxt = {
      version: '4.0.0',
      options: {
        dev: false,
        plugins: [],
        appConfig: {},
        sitemap: {},
        buildDir: '.nuxt',
        ...customOptions,
      },
      hook: (name: string, cb: (arg: never) => void) => {
        if (name === 'components:dirs') {
          (cb as (dirs: unknown[]) => void)(componentDirs)
        }
        else if (name === 'pages:extend') {
          (cb as (pages: NuxtPage[]) => void)(pages)
        }
        else if (name === 'pages:resolved') {
          pagesResolvedHooks.push(cb as (pages: NuxtPage[]) => void)
        }
        else if (name === 'imports:extend') {
          (cb as (imports: MockImport[]) => void)(imports)
        }
        else if (name === 'content:file:afterParse') {
          afterParseHooks.push(cb as (ctx: AfterParsePayload) => void)
        }
        else if (name === 'nitro:prepare:types') {
          (cb as (options: MockNitroTypesOptions) => void)(nitroTypes)
        }
      },
      callHook: async () => {},
    }
    return { nuxt, pages, imports, componentDirs, afterParseHooks, pagesResolvedHooks, nitroTypes }
  }

  it('disables notes and tags by default while enabling all other routes', async () => {
    const { nuxt, pages } = createMockNuxt()

    await runModule({}, nuxt as unknown as Nuxt)

    expect(nuxt.options.appConfig.nuxtify?.content?.articles?.enabled).toBe(true)
    expect(nuxt.options.appConfig.nuxtify?.content?.notes?.enabled).toBe(false)
    expect(nuxt.options.appConfig.nuxtify?.content?.topics?.enabled).toBe(true)
    expect(nuxt.options.appConfig.nuxtify?.content?.contributors?.enabled).toBe(true)
    expect(nuxt.options.appConfig.nuxtify?.content?.tags?.enabled).toBe(false)
    expect(nuxt.options.appConfig.nuxtify?.content?.docs?.enabled).toBe(true)
    expect(nuxt.options.appConfig.nuxtify?.content?.docs?.routePrefix).toBe('/docs')
    expect(nuxt.options.appConfig.nuxtify?.content?.scheduledCollections).toEqual(['articles', 'notes', 'pages', 'docs'])
    expect((nuxt.options.appConfig.nuxtify?.content?.articles as { schemaType?: string } | undefined)?.schemaType).toBe('Article')
    expect((nuxt.options.appConfig.nuxtify?.content?.articles as { toc?: { enabled?: boolean, title?: string } } | undefined)?.toc).toEqual({
      enabled: true,
      title: 'On this page',
    })
    expect((nuxt.options.appConfig.nuxtify?.content?.notes as { schemaType?: string } | undefined)?.schemaType).toBe('BlogPosting')
    expect((nuxt.options.appConfig.nuxtify?.content?.docs as { schemaType?: string } | undefined)?.schemaType).toBe('TechArticle')
    expect((nuxt.options.appConfig.nuxtify?.content?.docs as { lastUpdated?: { enabled?: boolean, label?: string } } | undefined)?.lastUpdated).toEqual({
      enabled: true,
      label: 'Last updated',
    })
    expect(JSON.stringify(nuxt.options.plugins)).toContain('brandFallback')

    expect(nuxt.options.sitemap.exclude).toEqual(['/notes', '/notes/**', '/tags', '/tags/**'])
    const pageNames = pages.map(p => p.name)
    expect(pageNames).toContain('articles')
    expect(pageNames).toContain('articles-slug')
    expect(pageNames).not.toContain('notes')
    expect(pageNames).not.toContain('notes-slug')
    expect(pageNames).not.toContain('tags-slug')
    expect(pageNames).toContain('topics')
    expect(pageNames).toContain('topics-slug')
    expect(pageNames).toContain('contributors')
    expect(pageNames).toContain('contributors-slug')
    expect(pageNames).toContain('docs')
  })

  it('enables notes and tags routes with no sitemap excludes when notes.enabled is true', async () => {
    const { nuxt, pages } = createMockNuxt()

    await runModule({
      content: {
        notes: {
          enabled: true,
        },
      },
    }, nuxt as unknown as Nuxt)

    expect(nuxt.options.appConfig.nuxtify?.content?.notes?.enabled).toBe(true)
    expect(nuxt.options.appConfig.nuxtify?.content?.tags?.enabled).toBe(true)
    expect(nuxt.options.sitemap.exclude).toBeUndefined()

    const pageNames = pages.map(p => p.name)
    expect(pageNames).toContain('notes')
    expect(pageNames).toContain('notes-slug')
    expect(pageNames).toContain('tags-slug')
  })

  it('excludes docs routes and adds sitemap exclude when docs.enabled is false', async () => {
    const { nuxt, pages } = createMockNuxt()

    await runModule({
      content: {
        docs: {
          enabled: false,
          routePrefix: '/handbook',
        },
      },
    }, nuxt as unknown as Nuxt)

    expect(nuxt.options.appConfig.nuxtify?.content?.docs?.enabled).toBe(false)
    expect(nuxt.options.sitemap.exclude).toContain('/handbook')
    expect(nuxt.options.sitemap.exclude).toContain('/handbook/**')
    expect(pages.map(p => p.name)).not.toContain('docs')
  })

  it('registers custom docs routePrefix before other routes via unshift', async () => {
    const { nuxt, pages } = createMockNuxt()

    await runModule({
      content: {
        docs: {
          enabled: true,
          routePrefix: '/handbook',
        },
      },
    }, nuxt as unknown as Nuxt)

    const docsRoute = pages.find(p => p.name === 'docs')
    expect(docsRoute?.path).toBe('/handbook/:slug(.*)*')
    expect(pages[0]?.name).toBe('docs')
  })

  it('excludes articles routes and adds sitemap exclude when articles.enabled is false', async () => {
    const { nuxt, pages } = createMockNuxt()

    await runModule({
      content: {
        articles: {
          enabled: false,
          routePrefix: '/blog',
        },
      },
    }, nuxt as unknown as Nuxt)

    expect(nuxt.options.appConfig.nuxtify?.content?.articles?.enabled).toBe(false)
    expect(nuxt.options.sitemap.exclude).toContain('/blog')
    expect(nuxt.options.sitemap.exclude).toContain('/blog/**')

    const pageNames = pages.map(p => p.name)
    expect(pageNames).not.toContain('articles')
    expect(pageNames).not.toContain('articles-slug')
  })

  it('excludes notes and tags when notes.enabled is false', async () => {
    const { nuxt, pages } = createMockNuxt()

    await runModule({
      content: {
        notes: {
          enabled: false,
        },
      },
    }, nuxt as unknown as Nuxt)

    expect(nuxt.options.appConfig.nuxtify?.content?.notes?.enabled).toBe(false)
    expect(nuxt.options.appConfig.nuxtify?.content?.tags?.enabled).toBe(false)
    expect(nuxt.options.sitemap.exclude).toContain('/notes')
    expect(nuxt.options.sitemap.exclude).toContain('/notes/**')
    expect(nuxt.options.sitemap.exclude).toContain('/tags')
    expect(nuxt.options.sitemap.exclude).toContain('/tags/**')

    const pageNames = pages.map(p => p.name)
    expect(pageNames).not.toContain('notes')
    expect(pageNames).not.toContain('notes-slug')
    expect(pageNames).not.toContain('tags-slug')
  })

  it('excludes topics and contributors when disabled', async () => {
    const { nuxt, pages } = createMockNuxt({
      sitemap: {
        exclude: ['/existing-exclude'],
      },
    })

    await runModule({
      content: {
        topics: {
          enabled: false,
        },
        contributors: {
          enabled: false,
        },
      },
    }, nuxt as unknown as Nuxt)

    expect(nuxt.options.appConfig.nuxtify?.content?.topics?.enabled).toBe(false)
    expect(nuxt.options.appConfig.nuxtify?.content?.contributors?.enabled).toBe(false)
    expect(nuxt.options.sitemap.exclude).toContain('/existing-exclude')
    expect(nuxt.options.sitemap.exclude).toContain('/topics')
    expect(nuxt.options.sitemap.exclude).toContain('/topics/**')
    expect(nuxt.options.sitemap.exclude).toContain('/contributors')
    expect(nuxt.options.sitemap.exclude).toContain('/contributors/**')

    const pageNames = pages.map(p => p.name)
    expect(pageNames).not.toContain('topics')
    expect(pageNames).not.toContain('topics-slug')
    expect(pageNames).not.toContain('contributors')
    expect(pageNames).not.toContain('contributors-slug')
  })

  it('excludes tags when tags.enabled is false while notes.enabled is true', async () => {
    const { nuxt, pages } = createMockNuxt()

    await runModule({
      content: {
        notes: {
          enabled: true,
        },
        tags: {
          enabled: false,
        },
      },
    }, nuxt as unknown as Nuxt)

    expect(nuxt.options.appConfig.nuxtify?.content?.notes?.enabled).toBe(true)
    expect(nuxt.options.appConfig.nuxtify?.content?.tags?.enabled).toBe(false)
    expect(nuxt.options.sitemap.exclude).toEqual(['/tags', '/tags/**'])

    const pageNames = pages.map(p => p.name)
    expect(pageNames).toContain('notes')
    expect(pageNames).toContain('notes-slug')
    expect(pageNames).not.toContain('tags-slug')
  })

  it('preserves core useNuxtifyConfig import and registers nitro types', async () => {
    const imports: MockImport[] = [
      { name: 'useNuxtifyConfig', from: '@nuxtify/core/dist/runtime/composables/nuxtify', priority: -30 },
      { name: 'useDialog', from: '@nuxtify/core/dist/runtime/composables/dialog', priority: -30 },
    ]
    const { nuxt, nitroTypes } = createMockNuxt({}, imports)

    await runModule({
      email: {
        general: 'hello@example.com',
        support: 'support@example.com',
        reply: 'reply@example.com',
        provider: {
          defaultSubmitUrl: 'https://example.com/subscribe',
        },
      },
      navigation: {
        primary: [
          { text: 'Home', to: '/' },
          {
            title: 'CMS',
            links: [
              { text: 'Articles', description: 'Read posts', icon: 'mdi-post', to: '/articles' },
            ],
          },
        ],
      },
    }, nuxt as unknown as Nuxt)

    expect(imports).toEqual([
      { name: 'useNuxtifyConfig', from: '@nuxtify/core/dist/runtime/composables/nuxtify', priority: -30 },
      { name: 'useDialog', from: '@nuxtify/core/dist/runtime/composables/dialog', priority: -30 },
    ])
    expect(nitroTypes.references).toEqual([
      expect.objectContaining({
        path: expect.stringMatching(/(?:types\.d\.mts|module\.ts)$/),
      }),
    ])
  })

  it('assigns lower priority (-10) to @nuxtify/cms runtime auto-imports so host app overrides win', async () => {
    const { resolve } = createResolver(import.meta.url)
    const runtimeComposable = resolve('../../src/runtime/composables/usePublicCollection.ts')
    const runtimeUtil = resolve('../../src/runtime/utils/routes.ts')
    const appComposable = resolve('../../playground/app/composables/usePublicCollection.ts')
    const imports: MockImport[] = [
      { name: 'usePublicCollection', from: appComposable, priority: 0 },
      { name: 'usePublicCollection', from: runtimeComposable },
      { name: 'normalizePrefix', from: runtimeUtil },
    ]
    const { nuxt } = createMockNuxt({}, imports)

    await runModule({}, nuxt as unknown as Nuxt)

    expect(imports[0]?.priority).toBe(0)
    expect(imports[1]?.priority).toBe(-10)
    expect(imports[2]?.priority).toBe(-10)
  })

  it('excludes draft items from sitemap and robots in production via content:file:afterParse', async () => {
    const { nuxt, afterParseHooks } = createMockNuxt({ dev: false })
    await runModule({}, nuxt as unknown as Nuxt)

    expect(afterParseHooks.length).toBeGreaterThan(0)

    const draftArticle: Record<string, unknown> = {
      stem: 'articles/secret',
      path: '/articles/secret',
      draft: true,
      sitemap: { lastmod: '2026-05-01' },
    }
    afterParseHooks[0]?.({ collection: { name: 'articles' }, content: draftArticle })
    expect(draftArticle.sitemap).toBe(false)
    expect(draftArticle.robots).toBe(false)

    const draftPage: Record<string, unknown> = {
      stem: 'wip',
      path: '/wip',
      draft: true,
    }
    afterParseHooks[0]?.({ collection: { name: 'pages' }, content: draftPage })
    expect(draftPage.sitemap).toBe(false)
    expect(draftPage.robots).toBe(false)

    // Dev mode leaves drafts visible for preview
    const { nuxt: devNuxt, afterParseHooks: devHooks } = createMockNuxt({ dev: true })
    await runModule({}, devNuxt as unknown as Nuxt)
    const devDraft: Record<string, unknown> = {
      stem: 'articles/wip',
      path: '/articles/wip',
      draft: true,
    }
    devHooks[0]?.({ collection: { name: 'articles' }, content: devDraft })
    expect(devDraft.sitemap).toEqual({ loc: '/articles/wip' })
    expect(devDraft.robots).toBeUndefined()
  })

  it('excludes disabled collections regardless of folder path and maps custom routePrefix loc', async () => {
    const { nuxt, afterParseHooks } = createMockNuxt({ dev: false })
    await runModule({
      content: {
        articles: { routePrefix: '/blog' },
        notes: { enabled: false },
        tags: { description: 'Custom tag archive summary.' },
      },
    }, nuxt as unknown as Nuxt)

    expect((nuxt.options.appConfig.nuxtify?.content?.tags as { description?: string } | undefined)?.description)
      .toBe('Custom tag archive summary.')

    const postInArticlesFolder: Record<string, unknown> = {
      stem: 'articles/hello',
      path: '/articles/hello',
      sitemap: { lastmod: '2026-06-01' },
    }
    afterParseHooks[0]?.({ collection: { name: 'articles' }, content: postInArticlesFolder })
    expect(postInArticlesFolder.sitemap).toEqual({
      lastmod: '2026-06-01',
      loc: '/blog/hello',
    })

    const explicitLocPost: Record<string, unknown> = {
      stem: 'articles/override',
      path: '/articles/override',
      sitemap: { loc: '/custom/override' },
    }
    afterParseHooks[0]?.({ collection: { name: 'articles' }, content: explicitLocPost })
    expect(explicitLocPost.sitemap).toEqual({ loc: '/custom/override' })

    const optedOutPost: Record<string, unknown> = {
      stem: 'articles/hidden',
      path: '/articles/hidden',
      sitemap: false,
    }
    afterParseHooks[0]?.({ collection: { name: 'articles' }, content: optedOutPost })
    expect(optedOutPost.sitemap).toBe(false)

    const disabledNote: Record<string, unknown> = {
      stem: 'journal/entry',
      path: '/journal/entry',
      sitemap: { lastmod: '2026-06-01' },
    }
    afterParseHooks[0]?.({ collection: { name: 'notes' }, content: disabledNote })
    expect(disabledNote.sitemap).toBe(false)
  })

  it('maps nested docs sitemap locs to custom routePrefix and excludes .navigation items', async () => {
    const { nuxt, afterParseHooks } = createMockNuxt({ dev: false })
    await runModule({
      content: {
        docs: { routePrefix: '/handbook' },
      },
    }, nuxt as unknown as Nuxt)

    const nestedDoc: Record<string, unknown> = {
      stem: 'docs/1.getting-started/1.introduction',
      path: '/docs/getting-started/introduction',
    }
    afterParseHooks[0]?.({ collection: { name: 'docs' }, content: nestedDoc })
    expect(nestedDoc.sitemap).toEqual({ loc: '/handbook/getting-started/introduction' })

    const navMeta: Record<string, unknown> = {
      stem: 'docs/1.getting-started/.navigation',
      path: '/docs/getting-started/.navigation',
    }
    afterParseHooks[0]?.({ collection: { name: 'docs' }, content: navMeta })
    expect(navMeta.sitemap).toBe(false)
    expect(navMeta.robots).toBe(false)
  })

  it('replaces default scheduledCollections without concatenating arrays and normalizes publishedAt in afterParse', async () => {
    const { nuxt: emptyNuxt } = createMockNuxt({ dev: false })
    await runModule({
      content: {
        scheduledCollections: [],
      },
    }, emptyNuxt as unknown as Nuxt)
    expect(emptyNuxt.options.appConfig.nuxtify?.content?.scheduledCollections).toEqual([])

    const { nuxt: customNuxt, afterParseHooks } = createMockNuxt({ dev: false })
    await runModule({
      content: {
        scheduledCollections: ['articles', 'episodes'],
      },
    }, customNuxt as unknown as Nuxt)
    expect(customNuxt.options.appConfig.nuxtify?.content?.scheduledCollections).toEqual(['articles', 'episodes'])

    const futureEpisode: Record<string, unknown> = {
      stem: 'episodes/future',
      path: '/episodes/future',
      publishedAt: '2099-01-01T12:00:00-05:00',
      draft: false,
    }
    afterParseHooks[0]?.({ collection: { name: 'episodes' }, content: futureEpisode })
    expect(futureEpisode.publishedAt).toBe('2099-01-01T17:00:00.000Z')
    expect(futureEpisode.sitemap).toBeUndefined()
    expect(futureEpisode.robots).toBeUndefined()
  })

  it('skips registering CMS routes when host app defines page overrides', async () => {
    const appTopicsSlug: NuxtPage = {
      name: 'topics-slug',
      path: '/topics/:slug()',
      file: '/app/pages/topics/[slug].vue',
    }
    const appContributorsSlug: NuxtPage = {
      name: 'contributors-slug',
      path: '/contributors/:slug()',
      file: '/app/pages/contributors/[slug].vue',
    }
    const { nuxt, pages } = createMockNuxt({}, [], [appTopicsSlug, appContributorsSlug])

    await runModule({}, nuxt as unknown as Nuxt)

    const topicsSlugRoutes = pages.filter(p => p.name === 'topics-slug')
    const contributorsSlugRoutes = pages.filter(p => p.name === 'contributors-slug')
    expect(topicsSlugRoutes).toEqual([appTopicsSlug])
    expect(contributorsSlugRoutes).toEqual([appContributorsSlug])
    expect(pages.some(p => p.file?.includes('runtime/pages/topics/[slug].vue'))).toBe(false)
    expect(pages.some(p => p.file?.includes('runtime/pages/contributors/[slug].vue'))).toBe(false)

    // Non-overridden sibling index pages are still registered
    expect(pages.some(p => p.name === 'topics' && p.file?.includes('runtime/pages/topics/index.vue'))).toBe(true)
    expect(pages.some(p => p.name === 'contributors' && p.file?.includes('runtime/pages/contributors/index.vue'))).toBe(true)
  })

  it('detects host app overrides nested inside parent route children', async () => {
    const nestedTopics: NuxtPage = {
      path: '/topics',
      file: '/app/pages/topics.vue',
      children: [
        {
          name: 'topics',
          path: '',
          file: '/app/pages/topics/index.vue',
        },
        {
          name: 'topics-slug',
          path: ':slug()',
          file: '/app/pages/topics/[slug].vue',
        },
      ],
    }
    const { nuxt, pages } = createMockNuxt({}, [], [nestedTopics])

    await runModule({}, nuxt as unknown as Nuxt)

    expect(pages.some(p => p.file?.includes('runtime/pages/topics/index.vue'))).toBe(false)
    expect(pages.some(p => p.file?.includes('runtime/pages/topics/[slug].vue'))).toBe(false)
  })

  it('detects overrides using custom routePrefix and docs catch-all routes', async () => {
    const customPages: NuxtPage[] = [
      {
        name: 'categories-slug',
        path: '/categories/:slug()',
        file: '/app/pages/categories/[slug].vue',
      },
      {
        name: 'handbook-slug',
        path: '/handbook/:slug(.*)*',
        file: '/app/pages/handbook/[...slug].vue',
      },
      {
        name: 'articles-numeric',
        path: '/articles/:id(\\d+)',
        file: '/app/pages/articles/[id].vue',
      },
    ]
    const { nuxt, pages } = createMockNuxt({}, [], customPages)

    await runModule({
      content: {
        topics: { routePrefix: '/categories' },
        docs: { routePrefix: '/handbook' },
      },
    }, nuxt as unknown as Nuxt)

    // Custom routePrefix overrides skip CMS runtime pages even when Nuxt route names differ
    expect(pages.some(p => p.file?.includes('runtime/pages/topics/[slug].vue'))).toBe(false)
    expect(pages.some(p => p.file?.includes('runtime/pages/docs/[...slug].vue'))).toBe(false)
    // Non-overridden custom prefix index page is still registered
    expect(pages.some(p => p.name === 'topics' && p.path === '/categories')).toBe(true)
    // Constrained regex param does not suppress unconstrained articles/:slug
    expect(pages.some(p => p.name === 'articles-slug' && p.file?.includes('runtime/pages/articles/[slug].vue'))).toBe(true)
  })

  it('replaces @nuxtify/pages DynamicSlug placeholder regardless of module order and respects host slug override', async () => {
    const nuxtifyPagesSlug: NuxtPage = {
      name: 'slug',
      path: '/:slug?',
      file: '/project/node_modules/@nuxtify/pages/dist/runtime/pages/DynamicSlug.vue',
    }

    // Case 1: @nuxtify/pages ran before @nuxtify/cms, no host override
    const { nuxt: nuxt1, pages: pages1 } = createMockNuxt({}, [], [nuxtifyPagesSlug])
    await runModule({}, nuxt1 as unknown as Nuxt)
    expect(pages1.some(p => p.file?.includes('DynamicSlug.vue'))).toBe(false)
    expect(pages1.some(p => p.name === 'slug' && p.file?.includes('runtime/pages/[...slug].vue'))).toBe(true)

    // Case 2: @nuxtify/pages ran before @nuxtify/cms AND host defines pages/[...slug].vue
    const hostSlug: NuxtPage = {
      name: 'slug',
      path: '/:slug(.*)*',
      file: '/app/pages/[...slug].vue',
    }
    const { nuxt: nuxt2, pages: pages2 } = createMockNuxt({}, [], [nuxtifyPagesSlug, hostSlug])
    await runModule({}, nuxt2 as unknown as Nuxt)
    expect(pages2.some(p => p.file?.includes('DynamicSlug.vue'))).toBe(false)
    expect(pages2.some(p => p.file?.includes('runtime/pages/[...slug].vue'))).toBe(false)
    expect(pages2.filter(p => p.name === 'slug')).toEqual([hostSlug])

    // Case 3: older @nuxtify/pages registers DynamicSlug.vue after @nuxtify/cms
    const { nuxt: nuxt3, pages: pages3, pagesResolvedHooks } = createMockNuxt()
    await runModule({}, nuxt3 as unknown as Nuxt)
    pages3.unshift({ ...nuxtifyPagesSlug })
    pagesResolvedHooks.forEach(hook => hook(pages3))
    expect(pages3.some(p => p.file?.includes('DynamicSlug.vue'))).toBe(false)
    expect(pages3.some(p => p.name === 'slug' && p.file?.includes('runtime/pages/[...slug].vue'))).toBe(true)
  })

  it('registers runtime/components/mdc as prepended global unprefixed components and ignores mdc/** in the main dir', async () => {
    const { nuxt, componentDirs } = createMockNuxt()
    const existingMdcProseDir = {
      path: '/node_modules/@nuxtjs/mdc/dist/runtime/components/prose',
      pathPrefix: false,
      prefix: '',
      global: true,
      priority: 0,
    }
    componentDirs.push(existingMdcProseDir)

    await runModule({}, nuxt as unknown as Nuxt)

    const dirs = componentDirs as Array<{
      path: string
      ignore?: string[]
      pathPrefix?: boolean
      prefix?: string
      global?: boolean
      priority?: number
    }>

    const mdcDirIndex = dirs.findIndex(d => d.path.endsWith('/runtime/components/mdc'))
    const builtInProseIndex = dirs.indexOf(existingMdcProseDir)
    const mainDir = dirs.find(d => d.path.endsWith('/runtime/components'))

    expect(mdcDirIndex).toBe(0)
    expect(mdcDirIndex).toBeLessThan(builtInProseIndex)
    expect(dirs[mdcDirIndex]).toMatchObject({
      pathPrefix: false,
      prefix: '',
      global: true,
      priority: 0,
    })
    expect(mainDir?.ignore).toContain('mdc/**')
  })
})
