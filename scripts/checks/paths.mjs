import { listFiles, readText, resolveOutputFile } from './site-files.mjs'

const ATTR = /\s(href|src)\s*=\s*"([^"]*)"/g
const SRCSET = /\ssrcset\s*=\s*"([^"]*)"/g
const CSS_URL = /url\(\s*['"]?([^'")\s]+)/g

/** URL references in an HTML or CSS file, as { kind, url }. */
export function references(text, isCss) {
  const refs = []
  if (!isCss) {
    for (const m of text.matchAll(ATTR)) refs.push({ kind: m[1], url: m[2] })
    for (const m of text.matchAll(SRCSET)) {
      for (const part of m[1].split(',')) {
        const url = part.trim().split(/\s+/)[0]
        if (url) refs.push({ kind: 'srcset', url })
      }
    }
  }
  for (const m of text.matchAll(CSS_URL)) refs.push({ kind: 'url()', url: m[1] })
  return refs
}

/**
 * Root-relative references that escape the base path, and references under
 * the base path that no output file serves.
 */
export function checkPaths(dir, base) {
  const all = listFiles(dir)
  const files = new Set(all)
  const problems = []
  for (const file of all) {
    const isCss = file.endsWith('.css')
    if (!isCss && !file.endsWith('.html')) continue
    for (const { kind, url } of references(readText(dir, file), isCss)) {
      if (!url.startsWith('/') || url.startsWith('//')) continue
      if (!url.startsWith(base)) {
        problems.push(`${file}: ${kind} "${url}" starts at the host root, not under ${base}`)
        continue
      }
      const path = url.slice(base.length).split(/[?#]/)[0]
      if (!resolveOutputFile(files, path)) {
        problems.push(`${file}: ${kind} "${url}" points to a page or file that does not exist`)
      }
    }
  }
  return problems
}
