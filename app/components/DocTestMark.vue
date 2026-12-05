<!--
  The DocTest mark: a reference page behind a candidate page, one region of
  the candidate outlined the way a detected difference is. No text, so it
  renders the same without any font. Colors come from the theme tokens;
  public/favicon.svg is the standalone copy for the browser tab.
-->
<script setup lang="ts">
withDefaults(defineProps<{ size?: number, title?: string }>(), { size: 40, title: '' })
</script>

<template>
  <svg
    class="doctest-mark"
    viewBox="0 0 48 48"
    :width="size"
    :height="size"
    :role="title ? 'img' : undefined"
    :aria-hidden="title ? undefined : 'true'"
  >
    <title v-if="title">{{ title }}</title>
    <rect class="back" x="15" y="3" width="26" height="33" rx="3" />
    <rect class="front" x="7" y="11" width="26" height="33" rx="3" />
    <path class="text" d="M12 19h16M12 25h16M12 31h10M12 37h13" />
    <rect class="region" x="9.5" y="27.5" width="16" height="7" rx="1.5" />
  </svg>
</template>

<style scoped>
.doctest-mark { display: block; flex: none; }
.back { fill: var(--chrome); stroke: var(--line-strong); stroke-width: 2; }
.front { fill: var(--panel); stroke: var(--ink); stroke-width: 2; }
.text { stroke: var(--dim); stroke-width: 2; stroke-linecap: round; }
.region { fill: none; stroke: var(--accent); stroke-width: 2.5; }
</style>
