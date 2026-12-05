<!--
  Guides: navigation on the left, the page in the middle, its table of
  contents on the right. Below 1000 px the navigation folds into a <details>
  element and the table of contents moves above the text; both work without
  JavaScript.
-->
<template>
  <div class="page-shell">
    <a class="skip-link" href="#main">Skip to content</a>
    <SiteHeader />
    <div class="docs-shell">
      <DocsNav class="docs-nav" />
      <main id="main" class="docs-main">
        <slot />
      </main>
    </div>
    <SiteFooter />
  </div>
</template>
