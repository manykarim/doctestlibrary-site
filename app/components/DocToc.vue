<script setup lang="ts">
interface TocLink { id: string, text: string, depth: number, children?: TocLink[] }
defineProps<{ links: TocLink[] }>()
</script>

<template>
  <nav v-if="links.length" class="doc-toc" aria-label="On this page">
    <p class="nav-section">
      On this page
    </p>
    <ul>
      <li v-for="link in links" :key="link.id">
        <a :href="`#${link.id}`">{{ link.text }}</a>
        <ul v-if="link.children?.length">
          <li v-for="child in link.children" :key="child.id">
            <a :href="`#${child.id}`">{{ child.text }}</a>
          </li>
        </ul>
      </li>
    </ul>
  </nav>
</template>
