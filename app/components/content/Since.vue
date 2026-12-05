<!--
  Marks behavior introduced or changed in a release. In content:
  :since{v="0.37.0"}
-->
<script setup lang="ts">
defineProps<{ v: string }>()
</script>

<template>
  <span class="since" :title="`Introduced or changed in DocTest ${v}`">Since {{ v }}</span>
</template>

<style scoped>
.since {
  display: inline-block;
  padding: 1px 8px;
  border: 1px solid var(--section);
  border-radius: 999px;
  color: var(--section);
  font: 600 0.72rem/1.5 var(--font-display);
  letter-spacing: 0.04em;
  vertical-align: 0.1em;
  white-space: nowrap;
}
</style>
