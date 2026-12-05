/*
 * Screenshots of the review dashboard for the review guides. Start the
 * dashboard first, with the figure run ingested:
 *
 *   doctest-dashboard ingest figures/.work/output.xml
 *   doctest-dashboard serve --port 8099 --root figures
 *   node scripts/browser/dashboard-shots.mjs [http://127.0.0.1:8099]
 *
 * Writes public/images/dashboard-*.png (listed in public/images/SOURCES.md).
 */
import { launchBrowser } from './lib.mjs'

const base = process.argv[2] ?? 'http://127.0.0.1:8099'
const browser = await launchBrowser()
const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, colorScheme: 'light' })

async function shot(hash, file, prepare) {
  await page.goto(`${base}/${hash}`, { waitUntil: 'networkidle' })
  if (prepare) await prepare()
  await page.waitForTimeout(800)
  await page.screenshot({ path: `public/images/${file}` })
  console.log(`public/images/${file}`)
}

await shot('#/runs/1', 'dashboard-run.png')
await shot('#/comparisons/1', 'dashboard-viewer.png', async () => {
  await page.keyboard.press('5') // highlight mode: differences outlined
})
await shot('#/comparisons/1', 'dashboard-mask-editor.png', async () => {
  await page.keyboard.press('n') // step to the first detected region
  await page.getByRole('button', { name: /add ignore mask/i }).click()
  await page.waitForLoadState('networkidle')
})
await browser.close()
