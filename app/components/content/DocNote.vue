<!--
  A callout. In content:

    ::doc-note{type="limit"}
    Thin colored lines of 1–2 px are below the color check's resolution.
    ::

  Types: note (default), tip, warning, limit (a known limit of a feature).
-->
<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{ type?: 'note' | 'tip' | 'warning' | 'limit', title?: string }>(), {
  type: 'note',
  title: '',
})
const LABELS = { note: 'Note', tip: 'Tip', warning: 'Warning', limit: 'Known limit' }
const heading = computed(() => props.title || LABELS[props.type])
</script>

<template>
  <aside class="doc-note" :class="`doc-note-${type}`" :aria-label="heading">
    <p class="doc-note-title">
      {{ heading }}
    </p>
    <div class="doc-note-body">
      <slot />
    </div>
  </aside>
</template>

<style scoped>
.doc-note {
  margin: var(--space-5) 0;
  padding: var(--space-3) var(--space-4);
  border: 1px solid var(--line);
  border-left: 4px solid var(--accent);
  border-radius: var(--radius);
  background: var(--panel);
}

.doc-note-tip { border-left-color: var(--pass); }
.doc-note-warning { border-left-color: var(--fail); }
.doc-note-limit { border-left-color: var(--section); }

.doc-note-title {
  margin: 0 0 var(--space-1);
  font: 600 0.8rem/1.4 var(--font-display);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--dim);
}

.doc-note-body :deep(> :last-child) { margin-bottom: 0; }
</style>
