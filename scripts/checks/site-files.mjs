import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

/** Every file under `dir`, as POSIX paths relative to it. */
export function listFiles(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter(e => e.isFile())
    .map(e => relative(dir, join(e.parentPath, e.name)).split(sep).join('/'))
}

export function readText(dir, file) {
  return readFileSync(join(dir, file), 'utf8')
}

/**
 * The output file a site URL path is served from, or undefined.
 * `path` is relative to the base, without query or fragment.
 */
export function resolveOutputFile(files, path) {
  const p = decodeURI(path).replace(/^\/+/, '')
  const candidates = p === '' || p.endsWith('/')
    ? [`${p}index.html`]
    : [p, `${p}.html`, `${p}/index.html`]
  return candidates.find(c => files.has(c))
}
