import type { ContentNavigationItem, PageCollections, SurroundOptions } from '@nuxt/content'
import type { PublicCollectionChainablePromise } from '../types/content'
import type { ModuleOptions } from '../types/module'
import { shouldFilterScheduledCollection } from '../utils/scheduling'
import type { UsePublicCollectionOptions } from './usePublicCollection'
import { queryCollectionItemSurroundings, tryUseNuxtApp, useAppConfig } from '#imports'

export type UsePublicCollectionSurroundingsOptions<T extends keyof PageCollections> = SurroundOptions<keyof PageCollections[T]> & UsePublicCollectionOptions

/**
 * Wrapper around `@nuxt/content`'s `queryCollectionItemSurroundings` that excludes draft items
 * and future-dated scheduled items outside development mode (`!import.meta.dev`).
 */
export function usePublicCollectionSurroundings<T extends keyof PageCollections>(
  collection: T,
  path: string,
  opts?: UsePublicCollectionSurroundingsOptions<T>,
): PublicCollectionChainablePromise<T, ContentNavigationItem[]> {
  const { filterScheduled, ...surroundOpts } = opts ?? {}
  const query = queryCollectionItemSurroundings(collection, path, opts ? surroundOpts : undefined)
  if (!import.meta.dev) {
    query.where('draft' as keyof PageCollections[T], '=', false)

    const scheduledCollections = tryUseNuxtApp()
      ? (useAppConfig().nuxtify as ModuleOptions | undefined)?.content?.scheduledCollections
      : undefined
    if (shouldFilterScheduledCollection(String(collection), scheduledCollections, filterScheduled)) {
      const nowIso = new Date().toISOString()
      query.orWhere(group =>
        group
          .where('publishedAt', 'IS NULL')
          .where('publishedAt', '<=', nowIso),
      )
    }
  }
  return query
}
