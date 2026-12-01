import type { Collections } from '@nuxt/content'
import type { ModuleOptions } from '../types/module'
import { shouldFilterScheduledCollection } from '../utils/scheduling'
import { queryCollection, tryUseNuxtApp, useAppConfig } from '#imports'

export interface UsePublicCollectionOptions {
  /**
   * Override whether future-dated (`publishedAt > now`) items are excluded outside dev mode.
   * Defaults to checking `nuxtifyCms.content.scheduledCollections`.
   */
  filterScheduled?: boolean
}

export const usePublicCollection = <T extends keyof Collections>(
  collection: T,
  options?: UsePublicCollectionOptions,
) => {
  const query = queryCollection(collection)
  if (!import.meta.dev) {
    query.where('draft', '=', false)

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
