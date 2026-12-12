import type { AppConfig as NuxtSchemaAppConfig } from 'nuxt/schema'
import type { AppConfig, AppConfigInput, NuxtifyConfig } from '@nuxt/schema'
import type { HeaderNavAlign } from '@nuxtify/pages'
import { describe, expectTypeOf, it } from 'vitest'
import type { ArticleSchemaType } from '../../src/types/module'
import type { useAppConfig, useNuxtifyConfig } from '#imports'

declare module '@nuxt/schema' {
  interface NuxtifyContentOptions {
    __testPodcast?: { enabled?: boolean }
  }

  interface NuxtifyContentConfig {
    __testPodcast?: { enabled: boolean }
  }
}

describe('nuxtify cms config types', () => {
  it('types guaranteed core, pages, and cms defaults as non-optional on useNuxtifyConfig()', () => {
    type Config = ReturnType<typeof useNuxtifyConfig>

    expectTypeOf<Config['verboseLogs']>().toEqualTypeOf<boolean>()
    expectTypeOf<Config['brand']['name']>().toEqualTypeOf<string>()
    expectTypeOf<Config['routes']['privacy']>().toEqualTypeOf<string>()
    expectTypeOf<Config['header']['nav']['align']>().toEqualTypeOf<HeaderNavAlign>()
    expectTypeOf<Config['footer']['cta']['show']>().toEqualTypeOf<boolean>()
    expectTypeOf<Config['email']['provider']['defaultSubmitUrl']>().toEqualTypeOf<string>()
    expectTypeOf<Config['email']['reply']>().toEqualTypeOf<string>()
    expectTypeOf<Config['content']['scheduledCollections']>().toEqualTypeOf<string[]>()
    expectTypeOf<Config['content']['articles']['enabled']>().toEqualTypeOf<boolean>()
    expectTypeOf<Config['content']['articles']['schemaType']>().toEqualTypeOf<ArticleSchemaType>()
    expectTypeOf<Config['content']['articles']['readTime']['wordsPerMinute']>().toEqualTypeOf<number>()
    expectTypeOf<Config['content']['docs']['lastUpdated']['label']>().toEqualTypeOf<string>()
    expectTypeOf<Config['content']['tags']['prependIcon']>().toEqualTypeOf<string>()
  })

  it('keeps useNuxtifyConfig() and useAppConfig().nuxtify aligned across schema surfaces', () => {
    type FromComposable = ReturnType<typeof useNuxtifyConfig>
    type FromUseAppConfig = ReturnType<typeof useAppConfig>['nuxtify']

    expectTypeOf<FromComposable>().toEqualTypeOf<NuxtifyConfig>()
    expectTypeOf<FromComposable>().toEqualTypeOf<AppConfig['nuxtify']>()
    expectTypeOf<FromComposable>().toEqualTypeOf<NuxtSchemaAppConfig['nuxtify']>()
    expectTypeOf<FromUseAppConfig>().toEqualTypeOf<NuxtifyConfig>()
  })

  it('allows partial overrides in AppConfigInput while reflecting downstream @nuxt/schema augmentations', () => {
    const partialInput: NonNullable<AppConfigInput['nuxtify']> = {
      brand: { name: 'CMS Demo' },
      header: { nav: { align: 'left' } },
      email: { reply: 'reply@example.com', provider: { defaultSubmitUrl: 'https://example.com' } },
      content: {
        scheduledCollections: ['articles'],
        articles: { readTime: { wordsPerMinute: 250 } },
        notes: { enabled: true },
        __testPodcast: { enabled: true },
      },
    }

    expectTypeOf(partialInput).toMatchTypeOf<NonNullable<AppConfigInput['nuxtify']>>()
    expectTypeOf<ReturnType<typeof useNuxtifyConfig>['content']['__testPodcast']>().toEqualTypeOf<{ enabled: boolean } | undefined>()
    expectTypeOf<ReturnType<typeof useAppConfig>['nuxtify']['content']['__testPodcast']>().toEqualTypeOf<{ enabled: boolean } | undefined>()
  })
})
