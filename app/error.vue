<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{ error: NuxtError }>()
const { launched } = useSiteHead()
const notFound = computed(() => props.error.statusCode === 404)
if (!notFound.value) {
  usePageMeta({ title: 'Something went wrong', description: 'This page of the DocTest documentation could not be shown.' })
}
</script>

<template>
  <PreviewNotice v-if="!launched" />
  <NuxtLayout>
    <NotFound v-if="notFound" />
    <div v-else>
      <h1>Something went wrong</h1>
      <p>This page could not be shown. <NuxtLink to="/">Go to the home page</NuxtLink>.</p>
    </div>
  </NuxtLayout>
</template>
