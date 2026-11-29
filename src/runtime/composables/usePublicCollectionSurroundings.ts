import type { ContentNavigationItem, PageCollections, SurroundOptions } from '@nuxt/content'
import type { PublicCollectionChainablePromise } from '../types/content'
import { queryCollectionItemSurroundings } from '#imports'

/**
 * Wrapper around `@nuxt/content`'s `queryCollectionItemSurroundings` that excludes draft items
 * outside development mode (`!import.meta.dev`).
 */
export function usePublicCollectionSurroundings<T extends keyof PageCollections>(
  collection: T,
  path: string,
  opts?: SurroundOptions<keyof PageCollections[T]>,
): PublicCollectionChainablePromise<T, ContentNavigationItem[]> {
  const query = queryCollectionItemSurroundings(collection, path, opts)
  if (!import.meta.dev) {
    query.where('draft' as keyof PageCollections[T], '=', false)
  }
  return query
}
