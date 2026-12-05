import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'

/** A throwaway output directory holding the given files. */
export function fakeSite(files: Record<string, string>): string {
  const dir = mkdtempSync(join(tmpdir(), 'site-'))
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(dir, path)), { recursive: true })
    writeFileSync(join(dir, path), text)
  }
  return dir
}

/** A page with a title, a description and the given body. */
export function page(body = '', title = 'T', description = 'D'): string {
  return `<html><head><title>${title}</title><meta name="description" content="${description}"></head><body>${body}</body></html>`
}
