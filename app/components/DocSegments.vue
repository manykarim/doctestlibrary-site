<!--
  Documentation generated from Libdoc: prose as sanitized HTML, examples as
  code plates. The HTML was sanitized and its links rewritten at build time
  (lib/reference/doc-html.mjs).
-->
<script setup lang="ts">
import type { Segment } from '~/utils/reference'

defineProps<{ segments: Segment[] }>()
</script>

<template>
  <div class="libdoc">
    <template v-for="(segment, i) in segments" :key="i">
      <!-- eslint-disable-next-line vue/no-v-html -->
      <div v-if="segment.type === 'html'" class="prose" v-html="segment.html" />
      <CodePlate v-else :code="segment.code ?? ''" language="robot-repl" filename="Example">
        <!-- eslint-disable-next-line vue/no-v-html -->
        <div v-html="segment.html" />
      </CodePlate>
    </template>
  </div>
</template>
