<!--
  Shows a file from examples/ exactly as CI runs it. In content:
  ::example-file{path="masks/edge-band.robot"}
  ::
-->
<script setup lang="ts">
const props = defineProps<{ path: string }>()
const { data: file, error } = await useAsyncData(`example:${props.path}`, () =>
  $fetch<{ path: string, language: string, code: string, html: string }>(`/api/examples/${props.path}`))
if (error.value) throw createError({ statusCode: 500, statusMessage: `Missing example file examples/${props.path}`, fatal: true })
const filename = computed(() => props.path.split('/').pop() ?? props.path)
</script>

<template>
  <CodePlate v-if="file" :code="file.code" :language="file.language" :filename="filename">
    <!-- eslint-disable-next-line vue/no-v-html -->
    <div v-html="file.html" />
  </CodePlate>
</template>
