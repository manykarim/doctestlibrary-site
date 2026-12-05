/*
 * Prints, as Markdown, the keyword changes between two documented versions
 * (content/libdoc/<Lib>-<version>.json).
 *
 *   node scripts/keyword-diff.mjs <from-version> <to-version>
 */
import { existsSync, readFileSync } from 'node:fs'
import { keywordDiff, keywordDiffMarkdown } from '../lib/release/keyword-diff.mjs'
import { LIBRARIES } from '../lib/reference/libraries.mjs'

const [from, to] = process.argv.slice(2)
const load = version => Object.fromEntries(LIBRARIES
  .map(l => [l.name, `content/libdoc/${l.name}-${version}.json`])
  .filter(([, file]) => existsSync(file))
  .map(([name, file]) => [name, JSON.parse(readFileSync(file, 'utf8'))]))
console.log(keywordDiffMarkdown(keywordDiff(load(from), load(to)), from, to))
