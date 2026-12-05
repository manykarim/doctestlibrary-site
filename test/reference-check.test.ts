import { rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { LIBRARIES } from '../lib/reference/libraries.mjs'
import { runChecks } from '../scripts/checks/index.mjs'
import { fakeSite } from './helpers'

const compare = { name: 'Compare Images', source: 'DocTest/VisualTest.py', lineno: 10 }
const own = { name: 'Compare Page To Baseline', source: 'DocTest/WebVisualTest.py', lineno: 5 }

/** A complete, consistent reference: Libdoc, overviews, generated JSON, output pages. */
function reference() {
  const files: Record<string, string> = { 'libdoc/LATEST': '1.0.0\n' }
  for (const lib of LIBRARIES) {
    const keywords = lib.name === 'VisualTest' ? [compare] : lib.name === 'WebVisualTest' ? [compare, own] : []
    files[`libdoc/${lib.name}-1.0.0.json`] = JSON.stringify({ keywords })
    files[`libraries/${lib.slug}.md`] = '---\ntitle: x\n---\n'
    files[`out/keywords/${lib.slug}/index.html`] = lib.name === 'WebVisualTest'
      ? '<a href="/s/keywords/visualtest/compare-images">Compare Images</a>'
      : ''
  }
  files['out/keywords/visualtest/compare-images/index.html'] = 'page'
  files['out/keywords/webvisualtest/compare-page-to-baseline/index.html'] = 'page'
  files['generated/keywords/visualtest/compare-images.json'] = JSON.stringify(
    { library: 'VisualTest', name: 'Compare Images', sourceTextLength: 100, renderedTextLength: 100 })
  const root = fakeSite(files)
  const dirs = { libdoc: join(root, 'libdoc'), generated: join(root, 'generated'), libraries: join(root, 'libraries') }
  const check = () => runChecks(join(root, 'out'), { only: ['reference'], referenceDirs: dirs })
  return { root, check }
}

describe('reference check', () => {
  it('passes a complete reference', () => {
    expect(reference().check()).toEqual([])
  })

  it('names a keyword whose page is missing', () => {
    const { root, check } = reference()
    rmSync(join(root, 'out/keywords/webvisualtest/compare-page-to-baseline'), { recursive: true })
    expect(check()).toEqual(['WebVisualTest: keyword "Compare Page To Baseline" has no page at keywords/webvisualtest/compare-page-to-baseline/'])
  })

  it('names a shared keyword missing from the sharing library\'s index', () => {
    const { root, check } = reference()
    writeFileSync(join(root, 'out/keywords/webvisualtest/index.html'), '')
    expect(check()).toEqual(['WebVisualTest: shared keyword "Compare Images" is not listed on keywords/webvisualtest/'])
  })

  it('names a keyword that lost content when rendered', () => {
    const { root, check } = reference()
    writeFileSync(join(root, 'generated/keywords/visualtest/compare-images.json'), JSON.stringify(
      { library: 'VisualTest', name: 'Compare Images', sourceTextLength: 100, renderedTextLength: 60 }))
    expect(check()).toEqual(['VisualTest: keyword "Compare Images" lost content when rendered (60 of 100 characters)'])
  })

  it('names a library without an authored overview', () => {
    const { root, check } = reference()
    rmSync(join(root, 'libraries/pdftest.md'))
    expect(check()).toEqual(['PdfTest: no authored overview at ' + `${join(root, 'libraries')}/pdftest.md`])
  })
})
