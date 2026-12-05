/*
 * Highlights every example file under examples/ into app/generated/examples/,
 * so guides can show the exact file CI runs (::example-file{path="..."}).
 *
 *   node scripts/build-examples.mjs
 */
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, extname, join, relative, sep } from 'node:path'
import { highlight } from '../lib/highlight.mjs'

const SRC = 'examples'
const OUT = 'app/generated/examples'
const LANGS = { '.robot': 'robot', '.resource': 'robot', '.py': 'python', '.json': 'json', '.yaml': 'yaml', '.yml': 'yaml' }

rmSync(OUT, { recursive: true, force: true })
let count = 0
for (const entry of readdirSync(SRC, { recursive: true, withFileTypes: true })) {
  const lang = LANGS[extname(entry.name)]
  if (!entry.isFile() || !lang) continue
  const path = relative(SRC, join(entry.parentPath, entry.name)).split(sep).join('/')
  const code = readFileSync(join(SRC, path), 'utf8').replace(/\r\n/g, '\n')
  const target = join(OUT, `${path}.json`)
  mkdirSync(dirname(target), { recursive: true })
  writeFileSync(target, JSON.stringify({ path, language: lang, code, html: await highlight(code, lang) }))
  count++
}
console.log(`Examples: ${count} files highlighted.`)
