import { toValue, type MaybeRefOrGetter } from 'vue'
import { normalizePrefix } from '../utils/routes'
import { useNuxtifyConfig } from './nuxtify'
import { usePublicCollection } from './usePublicCollection'
import { useAsyncData } from '#imports'

export const useContributor = (slug: MaybeRefOrGetter<string | undefined>) => {
  const nuxtifyConfig = useNuxtifyConfig()
  const contributorsPrefix = normalizePrefix(nuxtifyConfig.content?.contributors?.routePrefix, '/contributors')
  const authorSlug = toValue(slug)

  return useAsyncData(
    `contributor-${authorSlug || 'none'}`,
    async (nuxtApp) => {
      if (!authorSlug) return null

      const direct = await nuxtApp.runWithContext(() =>
        usePublicCollection('contributors')
          .path(`${contributorsPrefix}/${authorSlug}`)
          .first(),
      )
      if (direct) return direct

      return await nuxtApp.runWithContext(() =>
        usePublicCollection('contributors')
          .where('stem', 'LIKE', `%/${authorSlug}`)
          .first(),
      )
    },
    {
      immediate: Boolean(authorSlug),
    },
  )
}
