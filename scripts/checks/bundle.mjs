import { listFiles, readText } from './site-files.mjs'

// Strings that only occur inside the vendored grammars or a Shiki engine.
const MARKERS = ['source.robotframework', 'entity.name.function.keyword-call', 'onig.wasm', 'createHighlighterCore']

/** Client chunks that carry a grammar or a highlighter. */
export function checkBundle(dir) {
  return listFiles(dir)
    .filter(f => f.startsWith('_nuxt/') && f.endsWith('.js'))
    .flatMap((f) => {
      const js = readText(dir, f)
      const found = MARKERS.filter(m => js.includes(m))
      return found.length ? [`${f}: client chunk contains ${found.join(', ')} (highlighting must stay at build time)`] : []
    })
}
