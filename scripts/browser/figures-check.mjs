/*
 * Checks comparison figures on /styleguide in a real browser:
 * - without JavaScript, the region outlines switch off and on;
 * - at 375 px, each outline still covers its region of the image;
 * - assistive technology gets the figure's description (manifest alt text).
 *
 *   node scripts/browser/figures-check.mjs
 */
import { readFileSync } from 'node:fs'
import { withSite } from './lib.mjs'

const manifest = JSON.parse(readFileSync('figures/manifest.json', 'utf8'))
const byId = Object.fromEntries(manifest.figures.map(f => [f.id, f]))
const failures = []
const check = (ok, message) => { if (!ok) failures.push(message) }

await withSite(async (open) => {
  // Toggle without JavaScript.
  const page = await open('styleguide', { js: false })
  const fig = page.locator('figure.visual-fail').first()
  const regions = fig.locator('svg.regions')
  check(await regions.isVisible(), 'outlines are not shown by default')
  await fig.locator('label.regions-label').click()
  check(!(await regions.isVisible()), 'outlines do not switch off without JavaScript')
  await fig.locator('label.regions-label').click()
  check(await regions.isVisible(), 'outlines do not switch back on')

  // Outlines on target at a narrow width.
  const narrow = await open('styleguide', { width: 375, js: false })
  const nfig = narrow.locator('figure.visual-fail').first()
  const geometry = await nfig.evaluate((el) => {
    const img = el.querySelectorAll('.view-frame img')[1].getBoundingClientRect()
    const rect = el.querySelector('svg.regions rect').getBoundingClientRect()
    return { img: { x: img.x, y: img.y, w: img.width, h: img.height }, rect: { x: rect.x, y: rect.y, w: rect.width, h: rect.height } }
  })
  const fig0 = byId['label-date']
  const scale = geometry.img.w / fig0.images.candidate.width
  const region = fig0.regions[0]
  const expectedX = geometry.img.x + (region.x - 4) * scale
  const expectedW = (region.width + 8) * scale
  check(Math.abs(geometry.rect.x - expectedX) < 2 && Math.abs(geometry.rect.w - expectedW) < 2,
    `outline at 375px is off target: ${JSON.stringify(geometry.rect)} vs x=${expectedX.toFixed(1)} w=${expectedW.toFixed(1)}`)

  // Accessible description.
  const live = await open('styleguide')
  const cdp = await live.context().newCDPSession(live)
  const { nodes } = await cdp.send('Accessibility.getFullAXTree')
  const descriptions = nodes.map(n => n.description?.value).filter(Boolean)
  check(descriptions.includes(byId['badge-moved'].alt), 'the movement figure has no accessible description with its alt text')
})

if (failures.length) {
  console.error(`Figures check failed:\n  - ${failures.join('\n  - ')}`)
  process.exit(1)
}
console.log('Figures check passed.')
