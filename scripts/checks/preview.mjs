import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { listFiles, readText } from './site-files.mjs'

const EXEMPT = new Set(['200.html'])
const NOINDEX = /<meta\s+name="robots"\s+content="noindex"/
const NOTICE = /data-preview-notice/
const OG = ['og:title', 'og:description', 'og:image', 'og:url']

/**
 * Preview mode is all-or-nothing: notice and noindex on every page and a
 * closed robots.txt before launch; none of it after. Every page also needs a
 * canonical link and the Open Graph tags.
 */
export function checkPreviewMode(dir, launched) {
  const problems = []
  for (const file of listFiles(dir)) {
    if (!file.endsWith('.html') || EXEMPT.has(file)) continue
    const html = readText(dir, file)
    if (/http-equiv="refresh"/.test(html)) continue
    if (NOINDEX.test(html) === launched) problems.push(`${file}: ${launched ? 'has' : 'lacks'} noindex`)
    if (NOTICE.test(html) === launched) problems.push(`${file}: ${launched ? 'has' : 'lacks'} the preview notice`)
    if (!/<link\s+[^>]*rel="canonical"/.test(html)) problems.push(`${file}: no canonical link`)
    for (const p of OG) {
      if (!html.includes(`property="${p}"`)) problems.push(`${file}: no ${p}`)
    }
  }
  if (!existsSync(join(dir, 'robots.txt'))) {
    problems.push('robots.txt is missing')
  } else {
    const robots = readText(dir, 'robots.txt')
    if (launched && !/Allow: \/[\s\S]*Sitemap:/.test(robots)) problems.push('robots.txt does not allow crawling or name the sitemap')
    if (!launched && !/Disallow: \//.test(robots)) problems.push('robots.txt does not disallow crawling in preview')
  }
  if (!existsSync(join(dir, 'sitemap.xml'))) problems.push('sitemap.xml is missing')
  return problems
}
