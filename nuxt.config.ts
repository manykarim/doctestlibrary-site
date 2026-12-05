import { BASE, SITE_NAME, SITE_URL, isLaunched } from './site.config.mjs'

/*
 * The site is a GitHub Pages project site: everything lives under
 * /doctestlibrary-site/, in development too, so a root-relative path that
 * would break in production also breaks locally.
 */
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  modules: ['@nuxt/content'],
  devtools: { enabled: false },

  // node:sqlite instead of a native better-sqlite3 build.
  content: { experimental: { sqliteConnector: 'native' } },

  runtimeConfig: {
    public: { siteUrl: SITE_URL, siteName: SITE_NAME, launched: isLaunched() },
  },

  ssr: true,
  nitro: {
    preset: 'github-pages',
    prerender: { crawlLinks: true, routes: ['/', '/not-found'], failOnError: true },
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
