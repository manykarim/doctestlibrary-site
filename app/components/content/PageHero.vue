<!--
  The landing page's first screen: the mark, a headline that says what DocTest
  is, a lede (default slot) and actions. In content:

    ::page-hero{title="Visual and content testing for Robot Framework"}
    DocTest compares ...
    ::
-->
<script setup lang="ts">
defineProps<{ title: string, eyebrow?: string }>()
</script>

<template>
  <section class="page-hero">
    <DocTestMark :size="88" class="hero-mark" />
    <div>
      <p v-if="eyebrow" class="eyebrow">
        {{ eyebrow }}
      </p>
      <h1 class="hero-title">
        {{ title }}
      </h1>
      <div class="hero-body">
        <slot />
      </div>
    </div>
  </section>
</template>

<style scoped>
.page-hero {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  gap: var(--space-6);
  align-items: start;
  padding: var(--space-7) 0 var(--space-6);
}

.hero-title {
  font-size: clamp(2rem, 5vw, 3.2rem);
  max-width: 20ch;
  margin-bottom: var(--space-4);
}

.hero-body {
  font-size: 1.15rem;
  color: var(--dim);
  max-width: 60ch;
}

@media (max-width: 640px) {
  .page-hero { grid-template-columns: minmax(0, 1fr); gap: var(--space-4); }
}
</style>
