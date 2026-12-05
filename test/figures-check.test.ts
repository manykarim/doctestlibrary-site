import { createHash } from 'node:crypto'
import { rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { runChecks } from '../scripts/checks/index.mjs'
import { fakeSite } from './helpers'

const hash = (text: string) => createHash('sha256').update(text).digest('hex')

/** A consistent set: one figure referenced by a guide, with images, inputs and sources. */
function setup() {
  const manifest = {
    figures: [{
      id: 'label-date',
      images: { reference: { file: 'figures/label-date/reference.webp', sha256: hash('R') } },
      inputs: [{ file: 'inputs/a.png', sha256: hash('A') }],
    }],
  }
  const root = fakeSite({
    'content/docs/guide.md': '::comparison-figure{id="label-date"}\n::\n',
    'public/figures/label-date/reference.webp': 'R',
    'public/og.png': 'png',
    'public/images/SOURCES.md': '| File | Origin |\n|---|---|\n| `og.png` | drawn |\n',
    'figures/inputs/a.png': 'A',
    'figures/manifest.json': JSON.stringify(manifest),
  })
  const dirs = { content: join(root, 'content'), public: join(root, 'public'), figures: join(root, 'figures') }
  return { root, check: () => runChecks(root, { only: ['figures'], figureDirs: dirs }) }
}

describe('figure and image check', () => {
  it('passes traceable figures and images', () => {
    expect(setup().check()).toEqual([])
  })

  it('names a referenced figure without a manifest entry', () => {
    const { root, check } = setup()
    writeFileSync(join(root, 'content/docs/guide.md'), '::comparison-figure{id="nope"}\n::\n')
    expect(check()).toEqual(['content/docs/guide.md: figure "nope" has no entry in figures/manifest.json'])
  })

  it('names an entry whose image is missing', () => {
    const { root, check } = setup()
    rmSync(join(root, 'public/figures/label-date/reference.webp'))
    expect(check()).toEqual(['figure "label-date": reference image figures/label-date/reference.webp is missing'])
  })

  it('names a figure image replaced by hand', () => {
    const { root, check } = setup()
    writeFileSync(join(root, 'public/figures/label-date/reference.webp'), 'edited')
    expect(check()).toEqual(['figure "label-date": figures/label-date/reference.webp differs from the manifest; regenerate, do not edit figures by hand'])
  })

  it('names an input changed without regenerating', () => {
    const { root, check } = setup()
    writeFileSync(join(root, 'figures/inputs/a.png'), 'B')
    expect(check()).toEqual(['figure "label-date": input inputs/a.png changed since the figure was generated; regenerate'])
  })

  it('names a figure file the manifest does not know', () => {
    const { root, check } = setup()
    writeFileSync(join(root, 'public/figures/label-date/extra.webp'), 'x')
    expect(check()).toEqual(['public/figures/label-date/extra.webp is not in figures/manifest.json'])
  })

  it('names an image without a source entry', () => {
    const { root, check } = setup()
    writeFileSync(join(root, 'public/screenshot.png'), 'x')
    expect(check()).toEqual(['public/screenshot.png has no entry in public/images/SOURCES.md'])
  })
})
