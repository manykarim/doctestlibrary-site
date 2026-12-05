import { describe, expect, it } from 'vitest'
import { runChecks } from '../scripts/checks/index.mjs'
import { fakeSite, page } from './helpers'

const BASE = '/doctestlibrary-site/'

describe('output checks', () => {
  it('pass on a well-formed site', () => {
    const dir = fakeSite({
      'index.html': page(`<a href="${BASE}docs/masks">Masks</a><img src="${BASE}logo.svg" srcset="${BASE}logo.svg 1x">`),
      'docs/masks/index.html': page(`<a href="${BASE}#top">top</a><a href="https://example.org/">ext</a>`),
      'logo.svg': '<svg/>',
      '_nuxt/app.css': `a{background:url(${BASE}logo.svg)}`,
    })
    expect(runChecks(dir, { only: ['paths', 'metadata'] })).toEqual([])
  })

  it.each([
    ['href', `<a href="/docs/masks">x</a>`],
    ['src', `<img src="/logo.svg">`],
    ['srcset', `<img src="${BASE}a.svg" srcset="/a.svg 2x">`],
    ['url()', `<div style="background:url('/a.svg')"></div>`],
  ])('reject a root-relative %s', (kind, body) => {
    const dir = fakeSite({ 'index.html': page(body), 'a.svg': '<svg/>' })
    const problems = runChecks(dir, { only: ['paths', 'metadata'] })
    expect(problems.some(p => p.includes('starts at the host root') && p.includes(kind))).toBe(true)
  })

  it('reject a root-relative url() in CSS', () => {
    const dir = fakeSite({ 'index.html': page(), '_nuxt/a.css': 'a{background:url(/x.png)}' })
    expect(runChecks(dir, { only: ['paths', 'metadata'] })).toEqual([expect.stringContaining('_nuxt/a.css: url() "/x.png"')])
  })

  it('reject a link to a missing page and name source and target', () => {
    const dir = fakeSite({ 'index.html': page(`<a href="${BASE}docs/missing">x</a>`) })
    expect(runChecks(dir, { only: ['paths', 'metadata'] })).toEqual([
      `index.html: href "${BASE}docs/missing" points to a page or file that does not exist`,
    ])
  })

  it('reject a page without title or description', () => {
    const dir = fakeSite({
      'index.html': '<html><head><title></title></head><body></body></html>',
      '200.html': '<html></html>',
    })
    expect(runChecks(dir, { only: ['paths', 'metadata'] })).toEqual(['index.html: no title', 'index.html: no description'])
  })
})
