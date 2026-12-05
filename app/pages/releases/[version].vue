<script setup lang="ts">
const route = useRoute()
const version = String(route.params.version)
if (!/^\d+\.\d+\.\d+$/.test(version)) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
const { data: release } = await useAsyncData(`release-${version}`, () =>
  queryCollection('releases').path(`/releases/${version}`).first())
if (!release.value) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })
usePageMeta({ title: release.value.title, description: release.value.description })
</script>

<template>
  <article v-if="release" data-pagefind-body>
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <ol>
        <li><NuxtLink to="/releases">Releases</NuxtLink></li>
        <li aria-current="page">
          {{ release.version }}
        </li>
      </ol>
    </nav>
    <p class="eyebrow">
      Released {{ release.date }}
    </p>
    <h1>DocTest {{ release.version }}</h1>
    <p class="imported-note">
      Imported from the <a :href="release.url">GitHub release</a>, as written there.
    </p>
    <ContentRenderer :value="release" class="prose" />
  </article>
</template>

<style scoped>
.imported-note { color: var(--faint); font-size: 0.9rem; }
</style>
