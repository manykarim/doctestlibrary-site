import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { buildReference, ReferenceError } from '../lib/reference/build.mjs'
import { renderDoc } from '../lib/reference/doc-html.mjs'
import { LIBRARIES } from '../lib/reference/libraries.mjs'

const BASE = '/site/'

function keyword(name: string, source: string, lineno: number, doc = `<p>${name}.</p>`) {
  return { name, doc, shortdoc: `${name}.`, args: [], tags: [], source, lineno, returnType: null }
}

function spec(keywords: object[], extra: object = {}) {
  return { specversion: 4, doc: '<p>Library.</p>', inits: [], keywords, typedocs: [], ...extra }
}

// A fixed copy of the 0.37.0 Libdoc: the documented version in content/ changes on every import.
const real = (lib: string) => JSON.parse(readFileSync(`test/fixtures/libdoc/${lib}-0.37.0.json`, 'utf8'))

describe('documentation HTML', () => {
  it('rewrites keyword and section links to site paths under the base', async () => {
    const specs = {
      VisualTest: spec([
        keyword('Compare Images', 'DocTest/VisualTest.py', 10,
          '<p>See <a href="#Set%20Threshold" class="name">Set Threshold</a> and <a href="#Importing">importing</a>.</p>'),
        keyword('Set Threshold', 'DocTest/VisualTest.py', 20),
      ]),
    }
    const { keywords } = await buildReference(specs, { version: '1.0.0', base: BASE })
    const html = keywords.find(k => k.name === 'Compare Images')!.segments[0].html
    expect(html).toContain('href="/site/keywords/visualtest/set-threshold"')
    expect(html).toContain('href="/site/keywords/visualtest#importing"')
  })

  it('removes scripts, event handlers and javascript: links', async () => {
    const segments = await renderDoc(
      '<p onclick="steal()">Hi <script>alert(1)</script><a href="javascript:alert(2)">x</a><img src=x onerror=alert(3)></p>',
      () => undefined,
    )
    const html = segments.map(s => s.html).join('')
    expect(html).not.toMatch(/script|onclick|onerror|javascript:|<img/i)
    expect(html).toContain('Hi')
  })

  it('turns <pre> examples into highlighted code segments', async () => {
    const segments = await renderDoc('<p>Examples:</p><pre>\n<a href="#Compare%20Images">Compare Images</a>   a.png   b.png\n</pre>', () => '/x')
    expect(segments.map(s => s.type)).toEqual(['html', 'code'])
    expect(segments[1].code).toBe('Compare Images   a.png   b.png')
    expect(segments[1].html).toContain('class="shiki')
  })

  it('rejects an unsupported Libdoc spec version', async () => {
    await expect(buildReference({ VisualTest: spec([], { specversion: 99 }) }, { version: '1.0.0' }))
      .rejects.toThrow(/VisualTest-1.0.0.json has Libdoc spec version 99/)
    await expect(buildReference({ VisualTest: spec([], { specversion: 99 }) }, { version: '1.0.0' }))
      .rejects.toBeInstanceOf(ReferenceError)
  })
})

describe('keyword and type identity', () => {
  it('documents a shared keyword once, under the library that defines it', async () => {
    const shared = keyword('Compare Images', 'DocTest/VisualTest.py', 10)
    const specs = {
      VisualTest: spec([shared]),
      WebVisualTest: spec([shared, keyword('Compare Page To Baseline', 'DocTest/WebVisualTest.py', 5)]),
    }
    const { keywords, index } = await buildReference(specs, { version: '1.0.0' })
    expect(keywords.map(k => k.path).sort()).toEqual(['/keywords/visualtest/compare-images', '/keywords/webvisualtest/compare-page-to-baseline'])
    const web = index.libraries.find(l => l.slug === 'webvisualtest')!
    expect(web.shared).toEqual([expect.objectContaining({ name: 'Compare Images', path: '/keywords/visualtest/compare-images' })])
  })

  it('gives same-name keywords from different definitions their own pages', async () => {
    const specs = {
      VisualTest: spec([keyword('Set Result Json', 'DocTest/VisualTest.py', 10)]),
      PdfTest: spec([keyword('Set Result Json', 'DocTest/PdfTest.py', 10)]),
    }
    const { keywords } = await buildReference(specs, { version: '1.0.0' })
    expect(keywords.map(k => k.path).sort()).toEqual(['/keywords/pdftest/set-result-json', '/keywords/visualtest/set-result-json'])
  })

  it('fails on a slug collision and names both keywords', async () => {
    const specs = { VisualTest: spec([keyword('Get Text', 'DocTest/VisualTest.py', 1), keyword('Get  Text', 'DocTest/VisualTest.py', 2)]) }
    await expect(buildReference(specs, { version: '1.0.0' })).rejects.toThrow(/"Get Text" and "Get {2}Text" both have the slug "get-text"/)
  })

  it('builds the real 0.37.0 reference with one AssertionOperator page and no standard type pages', async () => {
    const specs = Object.fromEntries(LIBRARIES.map(l => [l.name, real(l.name)]))
    const { keywords, types, index } = await buildReference(specs, { version: '0.37.0' })
    expect(keywords.filter(k => k.name === 'Compare Images').map(k => k.path)).toEqual(['/keywords/visualtest/compare-images'])
    expect(types.map(t => t.name)).toEqual(['AssertionOperator'])
    const users = new Set(types[0].usages.map(u => u.library))
    expect(users.size).toBeGreaterThan(1)
    expect(index.libraries.find(l => l.slug === 'webvisualtest')!.shared).toHaveLength(22)
    expect(keywords).toHaveLength(54)
  })
})
