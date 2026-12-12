<script setup lang="ts">
import { computed } from 'vue'
import { parsePublishedAt } from '../../utils/scheduling'

const props = withDefaults(defineProps<{
  timestamp?: string | Date
  label?: string
  icon?: string
  monthFormat?: 'short' | 'long'
}>(), {
  timestamp: undefined,
  label: 'Last updated',
  icon: 'mdi-clock-outline',
  monthFormat: 'short',
})

const validTimestamp = computed(() =>
  parsePublishedAt(props.timestamp) ? props.timestamp : undefined,
)

const formattedLabel = computed(() => {
  const trimmed = props.label.trim()
  if (!trimmed) return ''
  return trimmed.endsWith(':') ? trimmed : `${trimmed}:`
})
</script>

<template>
  <div
    v-if="validTimestamp"
    class="docs-last-updated d-flex align-center ga-2 text-body-2 text-medium-emphasis mt-8"
  >
    <v-icon
      v-if="icon"
      :icon="icon"
      size="16"
      aria-hidden="true"
    />
    <span>
      <template v-if="formattedLabel">{{ formattedLabel }}&nbsp;</template>
      <NuxtTime
        :datetime="validTimestamp"
        year="numeric"
        :month="monthFormat"
        day="numeric"
      />
    </span>
  </div>
</template>
