<!-- A link styled as a button. In content: :btn{to="/docs" primary}[Read the guides] -->
<script setup lang="ts">
withDefaults(defineProps<{ to: string, primary?: boolean }>(), { primary: false })
</script>

<template>
  <NuxtLink :to="to" class="btn" :class="{ primary }">
    <slot />
  </NuxtLink>
</template>

<style scoped>
.btn {
  display: inline-block;
  padding: 10px 18px;
  border: 1px solid var(--line-strong);
  border-radius: var(--radius);
  background: var(--panel);
  color: var(--ink);
  font: 600 0.95rem/1.2 var(--font-display);
  text-decoration: none;
}

.btn:hover { border-color: var(--ink); }

.btn.primary {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--on-accent);
}

.btn.primary:hover { filter: brightness(1.08); }
</style>
