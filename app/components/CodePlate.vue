<!--
  A plate for code: file tab, highlighted code with line numbers, a status
  strip with the language and line count, and a copy action. The code is
  highlighted at build time and passed in as the default slot; `code` is the
  raw text the copy action copies. Line numbers come from CSS counters, so
  selecting and copying by hand never picks them up either.
-->
<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  code: string
  language?: string
  filename?: string
  lineNumbers?: boolean
}>(), { language: '', filename: '', lineNumbers: true })

const LABELS: Record<string, string> = {
  'robot': 'Robot Framework',
  'robot-repl': 'Robot Framework',
  'python': 'Python',
  'py': 'Python',
  'yaml': 'YAML',
  'yml': 'YAML',
  'json': 'JSON',
  'toml': 'TOML',
  'xml': 'XML',
  'html': 'HTML',
  'css': 'CSS',
  'ini': 'INI',
  'text': 'Text',
}

const label = computed(() => LABELS[props.language] ?? (props.language || 'Text'))
const tab = computed(() => props.filename || label.value)
const lineCount = computed(() => props.code.replace(/\n$/, '').split('\n').length)
</script>

<template>
  <figure class="code-plate" :class="{ 'no-numbers': !lineNumbers }">
    <div class="plate-bar">
      <span class="plate-tab">{{ tab }}</span>
      <CopyButton :text="code" />
    </div>
    <div class="plate-body">
      <slot />
    </div>
    <figcaption class="plate-status">
      <span>{{ label }}</span>
      <span>{{ lineCount }} {{ lineCount === 1 ? 'line' : 'lines' }}</span>
    </figcaption>
  </figure>
</template>
