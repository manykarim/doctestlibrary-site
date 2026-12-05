/*
 * Renders public/og.png (1200×630), the image shown when a page is shared:
 * the mark, the name and one line on what DocTest is. Uses the site's own
 * fonts and the light theme's token values. Re-run after changing the mark.
 *
 *   node scripts/build-og.mjs
 */
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { launchBrowser } from './browser/lib.mjs'

const font = f => `data:font/woff2;base64,${readFileSync(resolve('app/assets/fonts', f)).toString('base64')}`
const mark = readFileSync('public/favicon.svg', 'utf8').replace(/<!--[\s\S]*?-->/, '')

const html = `<!doctype html><html><head><style>
@font-face { font-family: 'Space Grotesk'; font-weight: 600; src: url(${font('space-grotesk-latin-600-normal.woff2')}); }
@font-face { font-family: 'Inter'; font-weight: 400; src: url(${font('inter-latin-400-normal.woff2')}); }
body { margin: 0; width: 1200px; height: 630px; background: #FAFAF8; color: #16191C;
  display: flex; align-items: center; gap: 64px; padding: 0 96px; box-sizing: border-box; }
.mark svg { width: 260px; height: 260px; }
h1 { font: 600 112px/1 'Space Grotesk'; margin: 0 0 24px; letter-spacing: -0.02em; }
p { font: 400 36px/1.35 'Inter'; margin: 0; color: #4F5861; max-width: 680px; }
</style></head><body>
<div class="mark">${mark}</div>
<div><h1>DocTest</h1><p>Visual and content testing of images, PDFs, print jobs and web pages for Robot Framework</p></div>
</body></html>`

const browser = await launchBrowser()
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light' })
await page.setContent(html, { waitUntil: 'load' })
await page.evaluate(() => document.fonts.ready)
await page.screenshot({ path: 'public/og.png' })
await browser.close()
console.log('Wrote public/og.png')
