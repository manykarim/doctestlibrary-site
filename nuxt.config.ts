import { readdirSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { LANGS, plateTheme } from './lib/languages.mjs'
import { BASE, SITE_NAME, SITE_URL, isLaunched } from './site.config.mjs'

/*
 * Every guide is prerendered even before a page links to it; the crawler
 * finds the rest (keywords, releases) from links.
 */
const guideRoutes = readdirSync('content/docs', { recursive: true, withFileTypes: true })
  .filter(e => e.isFile() && e.name.endsWith('.md'))
  .map(e => relative('content', join(e.parentPath, e.name)).split(sep).join('/'))
  .map(p => `/${p.replace(/(^|\/)index\.md$/, '').replace(/\.md$/, '')}`)

/*
 * Release pages, listed explicitly: the crawler skips links whose last
 * segment looks like a file name, and `/releases/0.37.0` reads as one.
 */
const releaseRoutes = readdirSync('content/releases')
  .filter(f => f.endsWith('.md'))
  .map(f => `/releases/${f.replace(/\.md$/, '')}`)

/*
 * The site is a GitHub Pages project site: everything lives under
 * /doctestlibrary-site/, in development too, so a root-relative path that
 * would break in production also breaks locally.
 */
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: ['@nuxt/content'],
  devtools: { enabled: false },

  content: {
    // node:sqlite instead of a native better-sqlite3 build.
    experimental: { sqliteConnector: 'native' },
    // Code is highlighted when the content is built; no highlighter ships
    // to the browser (scripts/checks/bundle.mjs).
    build: {
      markdown: {
        highlight: { theme: { default: plateTheme }, langs: LANGS },
      },
    },
  },

  runtimeConfig: {
    public: { siteUrl: SITE_URL, siteName: SITE_NAME, launched: isLaunched() },
  },

  ssr: true,
  nitro: {
    preset: 'github-pages',
    // The generated keyword reference (scripts/build-reference.mjs), read by
    // server/api/reference during prerendering only.
    serverAssets: [
      { baseName: 'reference', dir: '../app/generated/reference' },
      { baseName: 'examples', dir: '../app/generated/examples' },
    ],
    prerender: {
      crawlLinks: true,
      routes: ['/', '/not-found', '/styleguide', '/releases', '/community', ...guideRoutes, ...releaseRoutes],
      failOnError: true,
      // On Windows, two workers rendering the same route race on a rename in
      // Nuxt's payload cache (EPERM). One route at a time avoids it; CI runs
      // on Linux at full concurrency.
      ...(process.platform === 'win32' ? { concurrency: 1 } : {}),
    },
  },

  css: ['~/assets/css/fonts.css', '~/assets/css/tokens.css', '~/assets/css/base.css', '~/assets/css/plate.css', '~/assets/css/doc.css'],

  app: {
    baseURL: BASE,
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ],
      link: [{ rel: 'icon', type: 'image/svg+xml', href: `${BASE}favicon.svg` }],
      script: [
        {
          // Applies a stored theme choice before first paint (ThemeToggle.vue).
          innerHTML: "try{var t=localStorage.getItem('doctest-theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}",
          tagPosition: 'head',
          tagPriority: 'critical',
        },
      ],
    },
  },
})
