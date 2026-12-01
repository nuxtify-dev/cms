<!-- eslint-disable vue/multi-word-component-names -->
<script setup lang="ts">
import {
  useRoute,
  useAsyncData,
  usePublicCollection,
  useSeoMeta,
  useContentPageSchema,
  createError,
  useNuxtifyConfig,
  normalizePrefix,
} from '#imports'

const nuxtifyConfig = useNuxtifyConfig()
const route = useRoute()
const slug = route.params.slug as string

const { data: topic } = await useAsyncData(`topic-${route.path}`, async (nuxtApp) => {
  const direct = await nuxtApp.runWithContext(() =>
    usePublicCollection('topics').path(route.path).first(),
  )
  if (direct) return direct

  return await nuxtApp.runWithContext(() =>
    usePublicCollection('topics')
      .where('stem', 'LIKE', `%/${slug}`)
      .first(),
  )
})
if (!topic.value) {
  throw createError({ status: 404, statusText: 'Topic not found', fatal: import.meta.client })
}

const articlesEnabled = nuxtifyConfig.content?.articles?.enabled !== false

const { data: articles } = await useAsyncData(`articles-in-${slug}`, async (nuxtApp) => {
  if (!articlesEnabled) return []
  return await nuxtApp.runWithContext(() =>
    usePublicCollection('articles')
      .where('topics', 'LIKE', `%${slug}%`)
      .order('publishedAt', 'DESC')
      .all(),
  )
})

// SEO
// if (topic.value?.ogImage?.component) {
//   defineOgImage({ component: topic.value.ogImage.component, ...topic.value.ogImage.props })
// }
useSeoMeta(topic.value.seo || {})
const topicsPrefix = normalizePrefix(nuxtifyConfig.content?.topics?.routePrefix, '/topics')
const topicsTitle = nuxtifyConfig.content?.topics?.title ?? 'Topics'
useContentPageSchema(topic, {
  type: 'CollectionPage',
  breadcrumbs: [
    { title: 'Home', to: '/' },
    { title: topicsTitle, to: topicsPrefix },
  ],
})
</script>

<template>
  <PageContainer v-if="topic">
    <PageTitle
      :title="topic.title"
      :description="topic.description"
    />

    <PageBody>
      <ContentRenderer
        :value="topic"
        class="mb-12"
      />

      <template v-if="articles?.length">
        <h2 class="text-h4 font-weight-bold mb-6">
          Articles in {{ topic.title }}
        </h2>

        <ArticleCard
          v-for="(article, index) in articles"
          :key="article.path"
          :article
          :class="{ 'mt-12': index > 0 }"
        />
      </template>
    </PageBody>
  </PageContainer>
</template>
