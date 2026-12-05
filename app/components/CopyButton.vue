<!--
  Copies `text` to the clipboard. Only rendered with JavaScript, since it
  cannot work without it; the code itself stays selectable either way.
-->
<script setup lang="ts">
import { ref } from 'vue'

const props = withDefaults(defineProps<{ text: string, label?: string }>(), { label: 'Copy' })
const copied = ref(false)

async function copy() {
  try {
    await navigator.clipboard.writeText(props.text)
    copied.value = true
    setTimeout(() => (copied.value = false), 1500)
  }
  catch {}
}
</script>

<template>
  <ClientOnly>
    <button type="button" class="copy-button" :aria-label="`${label} to clipboard`" @click="copy">
      {{ copied ? 'Copied' : label }}
    </button>
  </ClientOnly>
</template>

<style scoped>
.copy-button {
  font: 600 0.75rem/1 var(--font-display);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  padding: 6px 10px;
  border: 1px solid var(--plate-line);
  border-radius: 4px;
  background: var(--plate-chrome);
  color: var(--plate-ink);
  cursor: pointer;
}

.copy-button:hover { border-color: var(--plate-dim); }
.copy-button:focus-visible { outline: 2px solid var(--plate-accent); outline-offset: 2px; }
</style>
