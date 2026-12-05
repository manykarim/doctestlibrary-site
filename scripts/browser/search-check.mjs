/*
 * Checks site search in a real browser: a query equal to a keyword name
 * returns that keyword's page first, for one keyword of each library.
 *
 *   node scripts/browser/search-check.mjs
 */
import { withSite } from './lib.mjs'

const QUERIES = {
  'Compare Images': 'keywords/visualtest/compare-images/',
  'Compare Page To Baseline': 'keywords/webvisualtest/compare-page-to-baseline/',
  'Compare Pdf Documents': 'keywords/pdftest/compare-pdf-documents/',
  'Compare Print Jobs': 'keywords/printjobtests/compare-print-jobs/',
  'Get Text With LLM': 'keywords/ai/get-text-with-llm/',
  'Check DocTest Environment': 'keywords/capabilitycheck/check-doctest-environment/',
}

const failures = []
await withSite(async (open) => {
  const page = await open('')
  await page.keyboard.press('/')
  const input = page.getByRole('searchbox', { name: 'Search terms' })
  await input.waitFor()
  for (const [query, expected] of Object.entries(QUERIES)) {
    await input.fill(query)
    const first = page.locator('.search-results a').first()
    await page.waitForFunction(q => document.querySelector('.search-dialog input').value === q
      && document.querySelectorAll('.search-results a').length > 0, query, { timeout: 10000 })
    await page.waitForTimeout(300)
    const href = await first.getAttribute('href')
    const ok = href?.endsWith(expected)
    console.log(`${ok ? 'ok ' : 'BAD'} ${query} -> ${href}`)
    if (!ok) failures.push(`"${query}" returned ${href} first, expected …/${expected}`)
  }
})

if (failures.length) {
  console.error(`Search check failed:\n  - ${failures.join('\n  - ')}`)
  process.exit(1)
}
console.log('Search check passed.')
