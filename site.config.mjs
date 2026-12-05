/** Values shared by nuxt.config.ts, the app and the build scripts. */
export const BASE = '/doctestlibrary-site/'
export const SITE_URL = 'https://manykarim.github.io/doctestlibrary-site'
export const SITE_NAME = 'DocTest'

/** Preview until the repository variable SITE_LAUNCHED is "true". */
export function isLaunched(env = process.env) {
  return env.SITE_LAUNCHED === 'true'
}
