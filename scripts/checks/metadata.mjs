import { listFiles, readText } from './site-files.mjs'

// The SPA fallback is an empty shell by design.
const EXEMPT = new Set(['200.html'])

const TITLE = /<title[^>]*>([^<]*)<\/title>/
const DESCRIPTION = /<meta\s+[^>]*name="description"[^>]*content="([^"]*)"|<meta\s+[^>]*content="([^"]*)"[^>]*name="description"/

/** Pages without a non-empty title or description. */
export function checkMetadata(dir) {
  const problems = []
  for (const file of listFiles(dir)) {
    if (!file.endsWith('.html') || EXEMPT.has(file)) continue
    const html = readText(dir, file)
    if (!TITLE.exec(html)?.[1]?.trim()) problems.push(`${file}: no title`)
    const d = DESCRIPTION.exec(html)
    if (!(d?.[1] ?? d?.[2] ?? '').trim()) problems.push(`${file}: no description`)
  }
  return problems
}
