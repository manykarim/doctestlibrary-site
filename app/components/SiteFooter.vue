<script setup lang="ts">
import { VERSION_TOKENS } from '~/utils/tokens'
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer-inner">
      <div>
        <p class="footer-title">
          DocTest {{ VERSION_TOKENS.doctest }}
        </p>
        <p>
          A Robot Framework library for visual and content testing of images,
          PDFs, print jobs and web pages.
        </p>
      </div>
      <nav aria-label="Footer">
        <ul>
          <li><NuxtLink to="/docs">Guides</NuxtLink></li>
          <li><NuxtLink to="/keywords">Keyword reference</NuxtLink></li>
          <li><a href="https://github.com/manykarim/robotframework-doctestlibrary">Library on GitHub</a></li>
          <li><a href="https://pypi.org/project/robotframework-doctestlibrary/">Package on PyPI</a></li>
          <li><a href="https://github.com/manykarim/doctestlibrary-site">Improve this site</a></li>
        </ul>
      </nav>
      <p class="footer-license">
        Text and figures: CC BY 4.0. Code: Apache 2.0.
      </p>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  margin-top: var(--space-8);
  border-top: 1px solid var(--line);
  background: var(--chrome);
  color: var(--dim);
  font-size: 0.9rem;
}

.site-footer-inner {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  gap: var(--space-5);
  max-width: 1320px;
  margin: 0 auto;
  padding: var(--space-6) var(--space-4);
}

.footer-title {
  font: 600 1rem/1.2 var(--font-display);
  color: var(--ink);
  margin-bottom: var(--space-2);
}

ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

li + li { margin-top: var(--space-1); }

.footer-license {
  grid-column: 1 / -1;
  margin: 0;
  color: var(--faint);
}

@media (max-width: 640px) {
  .site-footer-inner { grid-template-columns: minmax(0, 1fr); }
}
</style>
