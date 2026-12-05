import { listFiles, readText } from './site-files.mjs'

const TOKEN = /%%[a-z][\w-]*%%/

/** Output files that still contain a version token like %%doctest%%. */
export function checkTokens(dir) {
  return listFiles(dir)
    .filter(f => /\.(html|md|txt|json)$/.test(f) && !f.includes('__nuxt_content'))
    .flatMap((f) => {
      const m = TOKEN.exec(readText(dir, f))
      return m ? [`${f}: unresolved version token ${m[0]}`] : []
    })
}
