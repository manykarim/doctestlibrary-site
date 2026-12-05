/*
 * Checks the page layouts in a real browser:
 * - every focusable control shows a visible focus indicator;
 * - navigation links work without JavaScript;
 * - no page scrolls horizontally at 375 px.
 *
 *   node scripts/browser/layout-check.mjs [path ...]
 */
import { withSite } from './lib.mjs'

const PATHS = process.argv.slice(2).length ? process.argv.slice(2) : ['', 'docs', 'docs/concepts/masks', 'styleguide', 'not-found']
const failures = []
const check = (ok, message) => { if (!ok) failures.push(message) }

await withSite(async (open) => {
  for (const path of PATHS) {
    const narrow = await open(path, { width: 375, js: false })
    const overflow = await narrow.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    check(overflow <= 0, `/${path}: scrolls horizontally by ${overflow}px at 375px`)

    for (const dark of [false, true]) {
      const themed = await open(path, { dark })
      const height = await themed.evaluate(() => document.querySelector('.page-shell')?.getBoundingClientRect().height ?? 0)
      check(height > 200, `/${path}: content not shown in the ${dark ? 'dark' : 'light'} theme (height ${height})`)
    }

    const page = await open(path)
    const count = await page.evaluate(() => document.querySelectorAll('a[href], button, summary, input, [tabindex="0"]').length)
    const seen = new Set()
    for (let i = 0; i < count + 5; i++) {
      await page.keyboard.press('Tab')
      const info = await page.evaluate(() => {
        const el = document.activeElement
        if (!el || el === document.body) return null
        const cs = getComputedStyle(el)
        const style = el.matches('input') ? getComputedStyle(el.parentElement) : cs
        const visible = (cs.outlineStyle !== 'none' && Number.parseFloat(cs.outlineWidth) > 0)
          || cs.boxShadow !== 'none' || el.matches('input.visually-hidden')
        return { key: el.outerHTML.slice(0, 80), visible, style: style.outlineStyle }
      })
      if (!info || seen.has(info.key)) continue
      seen.add(info.key)
      check(info.visible, `/${path}: no visible focus on ${info.key}`)
    }
  }

  // Without JavaScript, the header and guide links are plain links that load pages.
  const page = await open('docs/concepts/masks', { js: false })
  await page.locator('.site-nav a', { hasText: 'Keywords' }).click()
  await page.waitForLoadState('load')
  check(page.url().endsWith('/keywords/'), `header link without JavaScript went to ${page.url()}`)
  await page.goto(page.url().replace('keywords/', 'docs/concepts/masks/'))
  await page.locator('.nav-full a', { hasText: 'Masks' }).click()
  await page.waitForLoadState('load')
  check(page.url().endsWith('/docs/concepts/masks/'), `guide link without JavaScript went to ${page.url()}`)
})

if (failures.length) {
  console.error(`Layout check failed:\n  - ${failures.join('\n  - ')}`)
  process.exit(1)
}
console.log('Layout check passed.')
