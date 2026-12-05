<!--
  Wraps a table so a wide one scrolls inside its own box instead of widening
  the page. Every Markdown table renders through it (ProseTable).
-->
<template>
  <div class="doc-table" tabindex="0" role="region" aria-label="Table">
    <slot />
  </div>
</template>

<style scoped>
.doc-table {
  margin: var(--space-5) 0;
  max-width: 100%;
  overflow-x: auto;
  border: 1px solid var(--line);
  border-radius: var(--radius);
}

.doc-table :deep(table) {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.92rem;
}

.doc-table :deep(th),
.doc-table :deep(td) {
  padding: var(--space-2) var(--space-3);
  text-align: left;
  vertical-align: top;
  border-bottom: 1px solid var(--line);
}

.doc-table :deep(th) {
  background: var(--chrome);
  font-weight: 600;
  white-space: nowrap;
}

.doc-table :deep(tr:last-child td) { border-bottom: 0; }
</style>
