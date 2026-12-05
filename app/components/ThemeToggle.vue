<!--
  Switches between the light and dark theme and remembers the choice. Until
  the reader chooses, the system preference applies. The stored choice is
  applied by a script in <head> before first paint (nuxt.config.ts), so a
  page never flashes the other theme.

  Rendered only with JavaScript: without it the button could not work, and
  the system preference still applies.
-->
<script setup lang="ts">
const STORAGE_KEY = 'doctest-theme'

function current(): 'light' | 'dark' {
  const chosen = document.documentElement.dataset.theme
  if (chosen === 'light' || chosen === 'dark') return chosen
  return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function toggle() {
  const next = current() === 'dark' ? 'light' : 'dark'
  document.documentElement.dataset.theme = next
  try {
    localStorage.setItem(STORAGE_KEY, next)
  }
  catch {}
}
</script>

<template>
  <ClientOnly>
    <button type="button" class="theme-toggle" aria-label="Switch between light and dark theme" @click="toggle">
      <svg class="icon to-dark" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
      </svg>
      <svg class="icon to-light" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
    <template #fallback>
      <!-- Same size as the button, so the header does not move when it appears. -->
      <span class="theme-toggle theme-toggle-placeholder" aria-hidden="true" />
    </template>
  </ClientOnly>
</template>

<style scoped>
.theme-toggle {
  display: inline-grid;
  place-items: center;
  width: 40px;
  height: 40px;
  padding: 0;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--panel);
  color: var(--ink);
  cursor: pointer;
}

.theme-toggle:hover { border-color: var(--line-strong); }
.theme-toggle-placeholder { visibility: hidden; }

.icon {
  width: 20px;
  height: 20px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

</style>

<style>
/*
 * The icon shows the theme the button switches to. Unscoped on purpose:
 * in a scoped block, Vue drops everything after :global(), which would hide
 * the whole page instead of one icon.
 */
.theme-toggle .to-light { display: none; }
:root[data-theme="dark"] .theme-toggle .to-light { display: block; }
:root[data-theme="dark"] .theme-toggle .to-dark { display: none; }

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) .theme-toggle .to-light { display: block; }
  :root:not([data-theme="light"]) .theme-toggle .to-dark { display: none; }
}
</style>
