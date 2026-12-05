<!--
  Keyword reference navigation: every library, with its own keywords listed
  under the current one. Folds into a <details> element on narrow screens,
  like the guide navigation.
-->
<script setup lang="ts">
const { data: index } = await useReferenceIndex()
const route = useRoute()
const current = computed(() => route.path.split('/').filter(Boolean)[1] ?? '')
const isCurrent = (path: string) => route.path.replace(/\/$/, '') === path
</script>

<template>
  <nav v-if="index" aria-label="Keyword reference">
    <details class="nav-fold">
      <summary>All libraries</summary>
      <ul>
        <li v-for="lib in index.libraries" :key="lib.slug">
          <NuxtLink :to="`/keywords/${lib.slug}`">
            {{ lib.name }}
          </NuxtLink>
        </li>
      </ul>
    </details>
    <div class="nav-full">
      <div v-for="lib in index.libraries" :key="lib.slug" class="nav-group">
        <p class="nav-section">
          <NuxtLink :to="`/keywords/${lib.slug}`" class="rail-library">
            {{ lib.name }}
          </NuxtLink>
        </p>
        <ul v-if="lib.slug === current">
          <li v-for="kw in lib.keywords" :key="kw.path">
            <NuxtLink :to="kw.path" :aria-current="isCurrent(kw.path) ? 'page' : undefined">
              {{ kw.name }}
            </NuxtLink>
          </li>
        </ul>
      </div>
    </div>
  </nav>
</template>

<style scoped>
.rail-library {
  border-left: 0 !important;
  padding-left: 0 !important;
  color: var(--faint) !important;
}
</style>
