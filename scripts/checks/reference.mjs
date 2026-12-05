import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { LIBRARIES, slugify } from '../../lib/reference/libraries.mjs'

/** Rendered keyword text may not be shorter than this share of the Libdoc text. */
export const MIN_RENDERED_RATIO = 0.9

export const REFERENCE_DIRS = {
  libdoc: 'content/libdoc',
  generated: 'app/generated/reference',
  libraries: 'content/libraries',
}

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'))
}

/**
 * - every keyword of the documented release is reachable: its page exists,
 *   and a library that shares it lists it on its index;
 * - no keyword lost content when its documentation was rendered;
 * - every library has an authored overview.
 */
export function checkReference(outDir, dirs = REFERENCE_DIRS) {
  const problems = []
  const version = readFileSync(join(dirs.libdoc, 'LATEST'), 'utf8').trim()
  const byModule = new Map(LIBRARIES.map(l => [l.module, l]))

  for (const lib of LIBRARIES) {
    if (!existsSync(join(dirs.libraries, `${lib.slug}.md`))) {
      problems.push(`${lib.name}: no authored overview at ${dirs.libraries}/${lib.slug}.md`)
    }
    const specFile = join(dirs.libdoc, `${lib.name}-${version}.json`)
    if (!existsSync(specFile)) {
      problems.push(`${lib.name}: no Libdoc file ${specFile}`)
      continue
    }
    const indexFile = join(outDir, 'keywords', lib.slug, 'index.html')
    const hasIndex = existsSync(indexFile)
    const indexHtml = hasIndex ? readFileSync(indexFile, 'utf8') : ''
    if (!hasIndex) problems.push(`${lib.name}: no library page keywords/${lib.slug}/`)
    for (const kw of readJson(specFile).keywords) {
      const owner = byModule.get(kw.source) ?? lib
      const path = `keywords/${owner.slug}/${slugify(kw.name)}`
      if (!existsSync(join(outDir, path, 'index.html'))) {
        problems.push(`${lib.name}: keyword "${kw.name}" has no page at ${path}/`)
      }
      else if (owner !== lib && hasIndex && !indexHtml.includes(`${path}"`)) {
        problems.push(`${lib.name}: shared keyword "${kw.name}" is not listed on keywords/${lib.slug}/`)
      }
    }
  }

  const keywordDir = join(dirs.generated, 'keywords')
  if (existsSync(keywordDir)) {
    for (const lib of readdirSync(keywordDir)) {
      for (const file of readdirSync(join(keywordDir, lib))) {
        const kw = readJson(join(keywordDir, lib, file))
        if (kw.sourceTextLength > 0 && kw.renderedTextLength < MIN_RENDERED_RATIO * kw.sourceTextLength) {
          problems.push(`${kw.library}: keyword "${kw.name}" lost content when rendered (${kw.renderedTextLength} of ${kw.sourceTextLength} characters)`)
        }
      }
    }
  }
  return problems
}
