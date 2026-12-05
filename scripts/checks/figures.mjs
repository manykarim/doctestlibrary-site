import { createHash } from 'node:crypto'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

export const FIGURE_DIRS = {
  content: 'content',
  public: 'public',
  figures: 'figures',
}

const IMAGE = /\.(png|jpe?g|gif|webp|svg|avif)$/i
const FIGURE_REF = /comparison-figure\{[^}]*\bid="([^"]+)"/g

function files(dir) {
  if (!existsSync(dir)) return []
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter(e => e.isFile())
    .map(e => relative(dir, join(e.parentPath, e.name)).split(sep).join('/'))
}

const sha256 = path => createHash('sha256').update(readFileSync(path)).digest('hex')

/**
 * Figures and images are traceable:
 * - every figure a page references has a manifest entry;
 * - every manifest entry's images and inputs exist and match their hashes,
 *   so a figure replaced by hand or an input changed without regenerating fails;
 * - every other image the site serves has an entry in public/images/SOURCES.md.
 */
export function checkFigures(dirs = FIGURE_DIRS) {
  const problems = []
  const manifestPath = join(dirs.figures, 'manifest.json')
  const manifest = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, 'utf8')) : { figures: [] }
  const entries = new Map(manifest.figures.map(f => [f.id, f]))

  for (const file of files(dirs.content).filter(f => f.endsWith('.md'))) {
    for (const [, id] of readFileSync(join(dirs.content, file), 'utf8').matchAll(FIGURE_REF)) {
      if (!entries.has(id)) problems.push(`content/${file}: figure "${id}" has no entry in figures/manifest.json`)
    }
  }

  const served = new Set()
  for (const figure of manifest.figures) {
    for (const [view, image] of Object.entries(figure.images ?? {})) {
      const path = join(dirs.public, image.file)
      served.add(image.file)
      if (!existsSync(path)) problems.push(`figure "${figure.id}": ${view} image ${image.file} is missing`)
      else if (sha256(path) !== image.sha256) problems.push(`figure "${figure.id}": ${image.file} differs from the manifest; regenerate, do not edit figures by hand`)
    }
    for (const input of figure.inputs ?? []) {
      const path = join(dirs.figures, input.file)
      if (!existsSync(path)) problems.push(`figure "${figure.id}": input ${input.file} is missing`)
      else if (sha256(path) !== input.sha256) problems.push(`figure "${figure.id}": input ${input.file} changed since the figure was generated; regenerate`)
    }
  }
  for (const file of files(join(dirs.public, 'figures'))) {
    if (!served.has(`figures/${file}`)) problems.push(`public/figures/${file} is not in figures/manifest.json`)
  }

  const sourcesPath = join(dirs.public, 'images', 'SOURCES.md')
  const listed = existsSync(sourcesPath)
    ? new Set([...readFileSync(sourcesPath, 'utf8').matchAll(/^\|\s*`([^`]+)`/gm)].map(m => m[1]))
    : new Set()
  for (const file of files(dirs.public).filter(f => IMAGE.test(f) && !f.startsWith('figures/'))) {
    if (!listed.has(file)) problems.push(`public/${file} has no entry in public/images/SOURCES.md`)
  }
  return problems
}
