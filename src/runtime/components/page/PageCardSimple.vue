<script setup lang="ts">
withDefaults(defineProps<{
  to: string
  title?: string
  description?: string
  buttonText?: string
}>(), {
  title: '',
  description: '',
  buttonText: 'Learn more',
})
</script>

<template>
  <v-card
    :to
    hover
    link
    class="rounded-xl pa-4 fill-height d-flex flex-column"
  >
    <v-card-title class="text-h5 font-weight-bold text-primary text-wrap">
      {{ title }}
    </v-card-title>

    <v-card-text
      v-if="description"
      class="text-body-1 text-medium-emphasis mt-2"
    >
      <MDC :value="description" />
    </v-card-text>

    <v-card-actions class="mt-auto">
      <span class="d-inline-flex align-center ga-2 px-2 text-button text-secondary">
        {{ buttonText }}
        <v-icon
          icon="mdi-arrow-right"
          size="small"
          aria-hidden="true"
        />
      </span>
    </v-card-actions>
  </v-card>
</template>
