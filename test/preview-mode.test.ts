import { describe, expect, it } from 'vitest'
import { runChecks } from '../scripts/checks/index.mjs'
import { pagePaths, robotsTxt, sitemapXml, writeDiscoveryFiles } from '../scripts/postgenerate/discovery.mjs'
import { fakeSite } from './helpers'

const SITE = 'https://example.org/site'
const head = (extra: string) =>
  `<title>T</title><meta name="description" content="D"><link rel="canonical" href="${SITE}/">`
  + '<meta property="og:title" content="T"><meta property="og:description" content="D">'
  + `<meta property="og:image" content="${SITE}/og.png"><meta property="og:url" content="${SITE}/">${extra}`
const previewPage = `<html><head>${head('<meta name="robots" content="noindex">')}</head><body><p data-preview-notice>Preview</p></body></html>`
const launchedPage = `<html><head>${head('')}</head><body></body></html>`

function site(pageHtml: string, launched: boolean) {
  const dir = fakeSite({ 'index.html': pageHtml, 'docs/index.html': pageHtml, '200.html': '<html></html>' })
  writeDiscoveryFiles(dir, SITE, launched)
  return dir
}

describe('preview mode', () => {
  it('passes a preview build with notice, noindex and a closed robots.txt', () => {
    expect(runChecks(site(previewPage, false), { launched: false, only: ['preview'] })).toEqual([])
  })

  it('passes a launched build without notice or noindex', () => {
    expect(runChecks(site(launchedPage, true), { launched: true, only: ['preview'] })).toEqual([])
  })

  it('fails a preview build that misses the notice on a page', () => {
    const problems = runChecks(site(launchedPage, false), { launched: false, only: ['preview'] })
    expect(problems).toContain('index.html: lacks noindex')
    expect(problems).toContain('docs/index.html: lacks the preview notice')
  })

  it('fails a launched build that still carries preview markers', () => {
    const problems = runChecks(site(previewPage, true), { launched: true, only: ['preview'] })
    expect(problems).toContain('index.html: has noindex')
    expect(problems).toContain('index.html: has the preview notice')
  })

  it('requires canonical and Open Graph tags', () => {
    const bare = '<html><head><meta name="robots" content="noindex"></head><body><p data-preview-notice></p></body></html>'
    const problems = runChecks(site(bare, false), { launched: false, only: ['preview'] })
    expect(problems).toEqual(expect.arrayContaining([
      'index.html: no canonical link', 'index.html: no og:title', 'index.html: no og:image',
    ]))
  })
})

describe('discovery files', () => {
  it('lists pages but not Nuxt shells or redirect stubs', () => {
    const dir = fakeSite({
      'index.html': '', 'docs/masks/index.html': '', '200.html': '', '404.html': '',
      'old/index.html': '<meta http-equiv="refresh" content="0; url=../docs/masks/">',
    })
    expect(pagePaths(dir)).toEqual(['', 'docs/masks/'])
    expect(sitemapXml(SITE, ['', 'docs/masks/'])).toContain(`<loc>${SITE}/docs/masks/</loc>`)
  })

  it('closes robots.txt in preview and names the sitemap after launch', () => {
    expect(robotsTxt(SITE, false)).toBe('User-agent: *\nDisallow: /\n')
    expect(robotsTxt(SITE, true)).toContain(`Sitemap: ${SITE}/sitemap.xml`)
  })
})
