import type { ContentNavigationItem, PageCollections } from '@nuxt/content'
import type { PublicCollectionChainablePromise } from '../types/content'
import type { ModuleOptions } from '../types/module'
import { shouldFilterScheduledCollection } from '../utils/scheduling'
import type { UsePublicCollectionOptions } from './usePublicCollection'
import { queryCollectionNavigation, tryUseNuxtApp, useAppConfig } from '#imports'

/**
 * Wrapper around `@nuxt/content`'s `queryCollectionNavigation` that excludes draft items
 * and future-dated scheduled items outside development mode (`!import.meta.dev`).
 */
export function usePublicCollectionNavigation<T extends keyof PageCollections>(
  collection: T,
  fields?: Array<keyof PageCollections[T]>,
  options?: UsePublicCollectionOptions,
): PublicCollectionChainablePromise<T, ContentNavigationItem[]> {
  const query = queryCollectionNavigation(collection, fields)
  if (!import.meta.dev) {
    // `.where` expects a field key; `draft` exists on all `@nuxtify/cms` page collections.
    query.where('draft' as keyof PageCollections[T], '=', false)

    const scheduledCollections = tryUseNuxtApp()
      ? (useAppConfig().nuxtify as ModuleOptions | undefined)?.content?.scheduledCollections
      : undefined
    if (shouldFilterScheduledCollection(String(collection), scheduledCollections, options?.filterScheduled)) {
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
