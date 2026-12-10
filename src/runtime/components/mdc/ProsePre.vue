<script setup lang="ts">
import { ref, computed, onMounted, nextTick, watch, onBeforeUnmount } from 'vue'
import { useCopyText } from '#imports'

const props = withDefaults(defineProps<{
  code?: string
  language?: string | null
  filename?: string | null
  highlights?: number[]
  meta?: string | null
  class?: string | null
  expanded?: boolean
  collapsedLines?: number
}>(), {
  code: '',
  language: null,
  filename: null,
  highlights: () => [],
  meta: null,
  class: null,
  expanded: false,
  collapsedLines: 8,
})

const bodyRef = ref<HTMLDivElement | null>(null)
const preRef = ref<HTMLPreElement | null>(null)
const copied = ref(false)
let resetTimer: ReturnType<typeof setTimeout> | null = null
let resizeObserver: ResizeObserver | null = null

const isAlwaysExpanded = computed(() => {
  return props.expanded || /\bexpanded\b/i.test(props.meta || '')
})

const isExpanded = ref(isAlwaysExpanded.value)

watch(isAlwaysExpanded, (val) => {
  if (val) isExpanded.value = true
})

const estimatedLineCount = computed(() => {
  const raw = props.code?.trimEnd()
  return raw ? raw.split(/\r?\n/).length : 0
})

const isOverflowing = ref(estimatedLineCount.value > props.collapsedLines)

const showCollapsed = computed(() => !isExpanded.value && isOverflowing.value)
const showCollapseControl = computed(() => isExpanded.value && isOverflowing.value && !isAlwaysExpanded.value)

const bodyStyle = computed(() => ({
  '--prose-pre-collapsed-lines': String(props.collapsedLines),
}))

const headerLabel = computed(() => {
  if (props.filename) return props.filename
  if (!props.language || props.language === 'text' || props.language === 'txt') return ''
  return props.language
})

const measureOverflow = () => {
  if (!import.meta.client || !preRef.value) return

  const style = window.getComputedStyle(preRef.value)
  const lineHeight = Number.parseFloat(style.lineHeight) || 23
  const paddingTop = Number.parseFloat(style.paddingTop) || 16
  const paddingBottom = Number.parseFloat(style.paddingBottom) || 16
  const threshold = props.collapsedLines * lineHeight + paddingTop + paddingBottom

  isOverflowing.value = preRef.value.scrollHeight > threshold + 4
}

onMounted(() => {
  nextTick(() => {
    measureOverflow()
    if (typeof ResizeObserver !== 'undefined' && bodyRef.value) {
      resizeObserver = new ResizeObserver(measureOverflow)
      resizeObserver.observe(bodyRef.value)
    }
  })
})

onBeforeUnmount(() => {
  if (resetTimer) clearTimeout(resetTimer)
  resizeObserver?.disconnect()
})

const toggleExpanded = () => {
  isExpanded.value = !isExpanded.value
}

const copyCode = async () => {
  const text = (props.code || preRef.value?.textContent || '').trimEnd()
  if (!text || !import.meta.client) return

  await useCopyText(text, props.filename || 'Code')

  if (navigator.clipboard) {
    copied.value = true
    if (resetTimer) clearTimeout(resetTimer)
    resetTimer = setTimeout(() => {
      copied.value = false
    }, 2000)
  }
}
</script>

<template>
  <v-sheet
    border
    rounded="lg"
    color="grey-lighten-5"
    class="prose-pre mb-4 overflow-hidden"
  >
    <div class="d-flex align-center justify-space-between pl-4 pr-2 py-1 border-b bg-grey-lighten-4">
      <span class="text-caption font-weight-medium text-medium-emphasis">
        {{ headerLabel }}
      </span>
      <v-btn
        size="small"
        variant="text"
        :color="copied ? 'success' : 'primary'"
        :prepend-icon="copied ? 'mdi-check' : 'mdi-content-copy'"
        class="text-none"
        :aria-label="copied ? 'Copied to clipboard' : 'Copy to clipboard'"
        @click="copyCode"
      >
        {{ copied ? 'Copied' : 'Copy' }}
      </v-btn>
    </div>

    <div
      ref="bodyRef"
      :class="['prose-pre__body position-relative', { 'prose-pre__body--collapsed': showCollapsed }]"
      :style="bodyStyle"
    >
      <pre
        ref="preRef"
        :class="['prose-pre__code pa-4 ma-0', props.class]"
      ><slot /></pre>

      <div
        v-if="showCollapsed"
        class="prose-pre__fade d-flex align-end justify-center pb-3 pt-10"
      >
        <v-btn
          size="small"
          variant="flat"
          color="surface"
          border
          prepend-icon="mdi-chevron-down"
          class="text-none"
          :aria-expanded="isExpanded"
          @click="toggleExpanded"
        >
          Expand
        </v-btn>
      </div>
    </div>

    <div
      v-if="showCollapseControl"
      class="d-flex justify-center py-2 border-t bg-grey-lighten-4"
    >
      <v-btn
        size="small"
        variant="text"
        color="primary"
        prepend-icon="mdi-chevron-up"
        class="text-none"
        :aria-expanded="isExpanded"
        @click="toggleExpanded"
      >
        Collapse
      </v-btn>
    </div>
  </v-sheet>
</template>

<style scoped>
.prose-pre__body--collapsed {
  max-height: calc(var(--prose-pre-collapsed-lines, 8) * 1.44rem + 2rem);
  overflow: hidden;
}

.prose-pre__code {
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-word;
  font-size: 0.9rem;
  line-height: 1.6;
}

.prose-pre__code :deep(code) {
  background: transparent;
  padding: 0;
}

.prose-pre__code :deep(code .line) {
  display: block;
}

.prose-pre__fade {
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  background: linear-gradient(
    to bottom,
    rgba(250, 250, 250, 0) 0%,
    rgba(250, 250, 250, 0.9) 55%,
    #fafafa 100%
  );
  pointer-events: none;
}

.prose-pre__fade :deep(.v-btn) {
  pointer-events: auto;
}
</style>
