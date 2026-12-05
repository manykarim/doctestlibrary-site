/*
 * Screenshots of the generated site for review.
 *
 *   node scripts/browser/screenshot.mjs <path> <out.png> [--dark] [--nojs] [--width=375] [--full]
 */
import { withSite } from './lib.mjs'

const [path = '', out = 'shot.png', ...flags] = process.argv.slice(2)
const has = f => flags.includes(f)
const width = Number(flags.find(f => f.startsWith('--width='))?.split('=')[1] ?? 1280)

await withSite(async (open) => {
  const page = await open(path, { width, dark: has('--dark'), js: !has('--nojs') })
  await page.screenshot({ path: out, fullPage: has('--full') })
})
console.log(`Saved ${out}`)
