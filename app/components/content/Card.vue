<!--
  A card in a CardGrid. With `to`, the title links to that page. In content:

    ::card{title="Masks" to="/docs/concepts/masks"}
    Ignore dates and IDs that change on every run.
    ::
-->
<script setup lang="ts">
defineProps<{ title: string, to?: string }>()
</script>

<template>
  <div class="card">
    <h3 class="card-title">
      <NuxtLink v-if="to" :to="to">
        {{ title }}
      </NuxtLink>
      <template v-else>
        {{ title }}
      </template>
    </h3>
    <div class="card-body">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.card {
  padding: var(--space-4);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--panel);
}

.card-title {
  margin: 0 0 var(--space-2);
  font-size: 1.05rem;
}

.card-title a {
  color: var(--ink);
  text-decoration: none;
}

.card-title a:hover { color: var(--accent); }

.card-body {
  color: var(--dim);
  font-size: 0.95rem;
}

.card-body :deep(> :last-child) { margin-bottom: 0; }
</style>
