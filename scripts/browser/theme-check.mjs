/*
 * Checks the theme toggle in a real browser:
 * - keyboard: Tab reaches the toggle, it shows a focus ring, Enter switches;
 * - the choice is stored and the next page is dark from first paint
 *   (the head script runs before any stylesheet).
 *
 *   node scripts/browser/theme-check.mjs
 */
import { readFileSync } from 'node:fs'
import { withSite } from './lib.mjs'

const failures = []
const check = (ok, message) => { if (!ok) failures.push(message) }

// Order in the generated HTML: the theme script must precede stylesheets.
const html = readFileSync('.output/public/index.html', 'utf8')
const scriptAt = html.indexOf('doctest-theme')
const styleAt = html.search(/<link[^>]+rel="stylesheet"/)
check(scriptAt > 0 && (styleAt < 0 || scriptAt < styleAt), 'theme script does not precede the stylesheets')

await withSite(async (open) => {
  const page = await open('styleguide')
  const toggle = page.locator('.site-header .theme-toggle')
  let reached = false
  for (let i = 0; i < 40 && !reached; i++) {
    await page.keyboard.press('Tab')
    reached = await toggle.evaluate(el => el === document.activeElement)
  }
  check(reached, 'Tab never reaches the theme toggle')
  const outline = await toggle.evaluate(el => getComputedStyle(el).outlineStyle)
  check(outline !== 'none', `focused toggle has no visible outline (${outline})`)
  await page.keyboard.press('Enter')
  check(await page.evaluate(() => document.documentElement.dataset.theme) === 'dark', 'Enter did not switch to dark')
  check(await page.evaluate(() => localStorage.getItem('doctest-theme')) === 'dark', 'choice not stored')

  // Same browser context: the stored choice applies to the next page.
  const next = await page.context().newPage()
  let firstPaintTheme
  await next.exposeFunction('reportTheme', t => { firstPaintTheme ??= t })
  await next.addInitScript(() => {
    document.addEventListener('DOMContentLoaded', () => window.reportTheme(document.documentElement.dataset.theme))
  })
  await next.goto(page.url().replace('styleguide/', ''), { waitUntil: 'networkidle' })
  check(firstPaintTheme === 'dark', `next page starts as ${firstPaintTheme ?? 'unset'}, not dark`)
  const bg = await next.evaluate(() => getComputedStyle(document.body).backgroundColor)
  check(bg === 'rgb(18, 20, 24)', `next page background is ${bg}, not the dark paper`)
  const shown = await next.evaluate(() => document.querySelector('.page-shell')?.getBoundingClientRect().height ?? 0)
  check(shown > 100, `next page content is not shown in the dark theme (height ${shown})`)
})

if (failures.length) {
  console.error(`Theme check failed:\n  - ${failures.join('\n  - ')}`)
  process.exit(1)
}
console.log('Theme check passed.')
