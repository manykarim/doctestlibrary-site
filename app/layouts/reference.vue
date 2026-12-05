<!-- Keyword reference: library and keyword rail on the left, the page on the right. -->
<template>
  <div class="page-shell">
    <a class="skip-link" href="#main">Skip to content</a>
    <SiteHeader />
    <div class="docs-shell">
      <KeywordRail class="docs-nav" />
      <main id="main" class="docs-main reference-main">
        <slot />
      </main>
    </div>
    <SiteFooter />
  </div>
</template>
