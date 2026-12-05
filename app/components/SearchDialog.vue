<!--
  Site search over the Pagefind index built after generation
  (scripts/postgenerate/search.mjs). Needs JavaScript, so it is only rendered
  in the browser; the index is loaded the first time the dialog opens.
  Opens with the header button or the / key.
-->
<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

interface Result { url: string, title: string, summary: string, excerpt: string, kind: string }

const base = useRuntimeConfig().app.baseURL
const dialog = ref<HTMLDialogElement>()
const input = ref<HTMLInputElement>()
const query = ref('')
const results = ref<Result[]>([])
const busy = ref(false)
let pagefind: any = null
let sequence = 0

async function load() {
  if (!pagefind) {
    pagefind = await import(/* @vite-ignore */ `${base}pagefind/pagefind.js`)
    await pagefind.options({ baseUrl: base })
  }
  return pagefind
}

async function open() {
  dialog.value?.showModal()
  await nextTick()
  input.value?.focus()
  load()
}

watch(query, async (q) => {
  const mine = ++sequence
  if (!q.trim()) {
    results.value = []
    return
  }
  busy.value = true
  const pf = await load()
  const search = await pf.search(q)
  const top = await Promise.all(search.results.slice(0, 20).map((r: any) => r.data()))
  if (mine !== sequence) return
  // Pagefind stems words ("jobs" → "job"), so a keyword whose name is the
  // query can rank below a similar one; an exact title match comes first.
  const wanted = q.trim().toLowerCase()
  const exact = top.filter((d: any) => d.meta?.title?.toLowerCase() === wanted)
  const ordered = [...exact, ...top.filter((d: any) => !exact.includes(d))].slice(0, 8)
  results.value = ordered.map((d: any) => ({
    url: d.url,
    title: d.meta?.title ?? d.url,
    summary: d.meta?.summary ?? '',
    excerpt: d.excerpt ?? '',
    kind: d.meta?.kind ?? '',
  }))
  busy.value = false
})

function onKey(event: KeyboardEvent) {
  const target = event.target as HTMLElement
  if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(target.tagName) && !dialog.value?.open) {
    event.preventDefault()
    open()
  }
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
defineExpose({ open })
</script>

<template>
  <ClientOnly>
    <button type="button" class="search-button" aria-label="Search the documentation" @click="open">
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>
      <span class="search-label">Search</span>
      <kbd>/</kbd>
    </button>
    <dialog ref="dialog" class="search-dialog" aria-label="Search the documentation" @click.self="dialog?.close()">
      <form method="dialog" class="search-form" @submit.prevent>
        <input
          ref="input"
          v-model="query"
          type="search"
          placeholder="Search guides and keywords"
          aria-label="Search terms"
          autocomplete="off"
        >
      </form>
      <p v-if="query && !busy && !results.length" class="search-empty">
        No results for “{{ query }}”.
      </p>
      <ol class="search-results" aria-live="polite">
        <li v-for="r in results" :key="r.url">
          <a :href="r.url">
            <span class="result-title">{{ r.title }}</span>
            <span v-if="r.kind" class="result-kind">{{ r.kind }}</span>
            <!-- eslint-disable-next-line vue/no-v-html -->
            <span class="result-text" v-html="r.summary || r.excerpt" />
          </a>
        </li>
      </ol>
    </dialog>
    <template #fallback>
      <!-- Same size as the button, so the header does not move when it appears. -->
      <span class="search-button search-placeholder" aria-hidden="true">
        <svg viewBox="0 0 24 24" /><span class="search-label">Search</span><kbd>/</kbd>
      </span>
    </template>
  </ClientOnly>
</template>

<style scoped>
.search-button {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  height: 40px;
  padding: 0 var(--space-3);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--panel);
  color: var(--dim);
  font: inherit;
  cursor: pointer;
}

.search-button svg { width: 18px; height: 18px; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; }
.search-button kbd { padding: 0 6px; border: 1px solid var(--line); border-radius: 4px; font-size: 0.75rem; }

.search-dialog {
  width: min(640px, calc(100vw - 32px));
  max-height: 80vh;
  margin-top: 10vh;
  padding: var(--space-4);
  border: 1px solid var(--line-strong);
  border-radius: var(--radius);
  background: var(--panel);
  color: var(--ink);
}

.search-dialog::backdrop { background: var(--plate-bg); opacity: 0.6; }

.search-form input {
  width: 100%;
  padding: var(--space-3);
  border: 1px solid var(--line-strong);
  border-radius: var(--radius);
  background: var(--paper);
  color: var(--ink);
  font: inherit;
}

.search-placeholder { visibility: hidden; }

.search-results { list-style: none; margin: var(--space-3) 0 0; padding: 0; }

.search-results a {
  display: grid;
  gap: 2px;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius);
  color: var(--ink);
  text-decoration: none;
}

.search-results a:hover,
.search-results a:focus-visible { background: var(--accent-soft); }

.result-title { font-weight: 600; }
.result-kind { font-size: 0.75rem; color: var(--section); }
.result-text { font-size: 0.88rem; color: var(--dim); }
.search-empty { color: var(--dim); }

@media (max-width: 640px) {
  .search-label,
  .search-button kbd { display: none; }
}
</style>
