<script setup lang="ts">
defineProps<{
  groups: { id: string, label: string, pages: { title: string, path: string }[] }[]
  isCurrent: (path: string) => boolean
}>()
</script>

<template>
  <div>
    <div v-for="group in groups" :key="group.id" class="nav-group">
      <p class="nav-section">
        {{ group.label }}
      </p>
      <ul>
        <li v-for="page in group.pages" :key="page.path">
          <NuxtLink :to="page.path" :aria-current="isCurrent(page.path) ? 'page' : undefined">
            {{ page.title }}
          </NuxtLink>
        </li>
      </ul>
    </div>
  </div>
</template>
