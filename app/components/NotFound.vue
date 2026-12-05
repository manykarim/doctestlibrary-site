<script setup lang="ts">
usePageMeta({
  title: 'Page not found',
  description: 'This page of the DocTest documentation does not exist. Start from the guides or the keyword reference.',
})
</script>

<template>
  <main>
    <h1>Page not found</h1>
    <p>
      There is no page at this address. It may have moved, or the link may
      have a typo.
    </p>
    <ul>
      <li><NuxtLink to="/">Home</NuxtLink></li>
      <li><NuxtLink to="/docs">Guides</NuxtLink></li>
      <li><NuxtLink to="/keywords">Keyword reference</NuxtLink></li>
    </ul>
  </main>
</template>
