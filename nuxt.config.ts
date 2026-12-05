/*
 * The site is a GitHub Pages project site: everything lives under
 * /doctestlibrary-site/, in development too, so a root-relative path that
 * would break in production also breaks locally.
 */
const BASE = '/doctestlibrary-site/'

export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: ['@nuxt/content'],
  devtools: { enabled: false },

  // node:sqlite instead of a native better-sqlite3 build.
  content: { experimental: { sqliteConnector: 'native' } },

  ssr: true,
  nitro: {
    preset: 'github-pages',
    prerender: { crawlLinks: true, routes: ['/'], failOnError: true },
  },

  app: {
    baseURL: BASE,
    head: {
      htmlAttrs: { lang: 'en' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      ],
    },
  },
})
