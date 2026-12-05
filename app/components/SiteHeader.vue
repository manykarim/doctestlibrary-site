<template>
  <header class="site-header">
    <div class="site-header-inner">
      <NuxtLink to="/" class="brand" aria-label="DocTest documentation home">
        <DocTestMark :size="32" />
        <span class="brand-name">DocTest</span>
      </NuxtLink>
      <nav class="site-nav" aria-label="Main">
        <NuxtLink to="/docs">Guides</NuxtLink>
        <NuxtLink to="/keywords">Keywords</NuxtLink>
        <NuxtLink to="/releases">Releases</NuxtLink>
        <NuxtLink to="/community">Community</NuxtLink>
        <a href="https://github.com/manykarim/robotframework-doctestlibrary">GitHub</a>
      </nav>
      <SearchDialog />
      <ThemeToggle />
    </div>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 10;
  background: var(--paper);
  border-bottom: 1px solid var(--line);
}

.site-header-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-5);
  max-width: 1320px;
  margin: 0 auto;
  padding: var(--space-2) var(--space-4);
}

.brand {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  color: var(--ink);
  text-decoration: none;
}

.brand-name {
  font: 600 1.25rem/1 var(--font-display);
  letter-spacing: -0.01em;
}

.site-nav {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1) var(--space-4);
  margin-right: auto;
}

.site-nav a {
  color: var(--dim);
  font-weight: 600;
  text-decoration: none;
  padding: var(--space-1) 0;
}

.site-nav a:hover,
.site-nav a.router-link-active {
  color: var(--ink);
}

.site-nav a.router-link-active {
  box-shadow: inset 0 -2px 0 var(--section);
}
</style>
