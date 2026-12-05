/*
 * Transforms content/libdoc/<Lib>-<LATEST>.json into app/generated/reference/:
 *
 *   index.json                       libraries, keyword lists, types
 *   keywords/<library>/<keyword>.json  one keyword page
 *   types/<type>.json                one type page
 *
 * Runs before every build (pnpm generate / dev). The output is gitignored.
 *
 *   node scripts/build-reference.mjs
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { archiveUrl, olderThan } from '../lib/reference/archive.mjs'
import { buildReference } from '../lib/reference/build.mjs'
import { LIBRARIES } from '../lib/reference/libraries.mjs'
import { BASE } from '../site.config.mjs'

const LIBDOC = 'content/libdoc'
const OUT = 'app/generated/reference'

const version = readFileSync(join(LIBDOC, 'LATEST'), 'utf8').trim()
const specs = {}
for (const lib of LIBRARIES) {
  const file = join(LIBDOC, `${lib.name}-${version}.json`)
  if (!existsSync(file)) throw new Error(`Missing ${file}; run scripts/fetch-libdoc.sh ${version} --latest`)
  specs[lib.name] = JSON.parse(readFileSync(file, 'utf8'))
}

const { index, keywords, types } = await buildReference(specs, { version, base: BASE })

// Older releases, linked to the library repository's archived Libdoc pages.
const archive = existsSync('content/archive.json') ? JSON.parse(readFileSync('content/archive.json', 'utf8')).libraries : {}
for (const lib of index.libraries) {
  lib.archive = olderThan(archive[lib.name] ?? [], version).map(v => ({ version: v, url: archiveUrl(lib.archivePrefix, v) }))
}

const write = (path, data) => {
  mkdirSync(dirname(join(OUT, path)), { recursive: true })
  writeFileSync(join(OUT, path), `${JSON.stringify(data)}\n`)
}
rmSync(OUT, { recursive: true, force: true })
write('index.json', index)
for (const kw of keywords) write(`keywords/${kw.librarySlug}/${kw.slug}.json`, kw)
for (const t of types) write(`types/${t.slug}.json`, t)

console.log(`Reference ${version}: ${index.libraries.length} libraries, ${keywords.length} keyword pages, ${types.length} type pages.`)
