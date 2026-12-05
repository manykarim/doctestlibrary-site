<!-- "Verified with DocTest x.y.z": the version a guide was last checked against. -->
<script setup lang="ts">
defineProps<{ version: string }>()
</script>

<template>
  <span class="verified">Verified with DocTest {{ version }}</span>
</template>

<style scoped>
.verified {
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: 0.85rem;
  color: var(--dim);
}

.verified::before {
  content: '';
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--pass);
}
</style>
