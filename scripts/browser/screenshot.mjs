/*
 * Screenshots of the generated site for review, using an installed Chrome or
 * Edge through playwright-core (no browser download).
 *
 *   node scripts/browser/screenshot.mjs <path> <out.png> [--dark] [--nojs] [--width=375] [--full]
 */
import { chromium } from 'playwright-core'
import { BASE } from '../../site.config.mjs'
import { startServer } from '../serve.mjs'

export async function launchBrowser() {
  for (const channel of ['chrome', 'msedge']) {
    try {
      return await chromium.launch({ channel })
    }
    catch {}
  }
  throw new Error('Neither Chrome nor Edge is installed.')
}

const [path = '', out = 'shot.png', ...flags] = process.argv.slice(2)
const has = f => flags.includes(f)
const width = Number(flags.find(f => f.startsWith('--width='))?.split('=')[1] ?? 1280)

const server = await startServer(4174)
const browser = await launchBrowser()
const page = await browser.newPage({
  viewport: { width, height: 900 },
  colorScheme: has('--dark') ? 'dark' : 'light',
  javaScriptEnabled: !has('--nojs'),
})
await page.goto(`http://localhost:4174${BASE}${path.replace(/^\//, '')}`, { waitUntil: 'networkidle' })
await page.screenshot({ path: out, fullPage: has('--full') })
console.log(`Saved ${out}`)
await browser.close()
server.close()
