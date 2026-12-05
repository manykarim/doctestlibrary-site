<!--
  Every fenced code block in content renders through this. The fence's
  filename (```robot [suite.robot]) becomes the plate's tab.
-->
<script setup lang="ts">
defineProps<{
  code: string
  language?: string | null
  filename?: string | null
  highlights?: number[]
  meta?: string | null
  class?: string | null
}>()
</script>

<template>
  <CodePlate :code="code" :language="language ?? ''" :filename="filename ?? ''">
    <pre :class="$props.class"><slot /></pre>
  </CodePlate>
</template>
