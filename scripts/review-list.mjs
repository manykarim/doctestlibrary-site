/*
 * Prints, as a Markdown checklist, what to review for an imported release:
 * guides verified against an older version, and figures affected by the
 * release note's behavior changes.
 *
 *   node scripts/review-list.mjs <version>
 */
import { readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { splitFrontmatter } from '../lib/markdown-twin.mjs'
import { LIBRARIES } from '../lib/reference/libraries.mjs'
import { reviewList, reviewListMarkdown } from '../lib/release/review-list.mjs'

const version = process.argv[2]
const note = splitFrontmatter(readFileSync(`content/releases/${version}.md`, 'utf8')).body
const guides = readdirSync('content/docs', { recursive: true, withFileTypes: true })
  .filter(e => e.isFile() && e.name.endsWith('.md'))
  .map((e) => {
    const file = join(e.parentPath, e.name)
    const { data } = splitFrontmatter(readFileSync(file, 'utf8'))
    return { path: relative('.', file).split(sep).join('/'), title: data.title, verified: data.verified ? String(data.verified) : null }
  })
const figures = JSON.parse(readFileSync('figures/manifest.json', 'utf8')).figures
const keywordNames = LIBRARIES.flatMap(l => JSON.parse(readFileSync(`content/libdoc/${l.name}-${version}.json`, 'utf8')).keywords.map(k => k.name))
console.log(reviewListMarkdown(reviewList({ version, note, guides, figures, keywordNames }), version))
