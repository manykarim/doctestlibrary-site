<template>
  <div class="page-shell">
    <a class="skip-link" href="#main">Skip to content</a>
    <SiteHeader />
    <main id="main" class="page-main">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
