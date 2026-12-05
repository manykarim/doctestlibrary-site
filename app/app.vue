<script setup lang="ts">
const { launched } = useSiteHead()
</script>

<template>
  <PreviewNotice v-if="!launched" />
  <NuxtPage />
</template>
