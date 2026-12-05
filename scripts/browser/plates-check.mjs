/*
 * Checks the code and terminal plates on /styleguide in a real browser:
 * - without JavaScript: code is highlighted, line numbers are not part of
 *   the text, and the shell tabs switch;
 * - with JavaScript: copying a two-command terminal session puts exactly
 *   the two commands on the clipboard.
 *
 *   node scripts/browser/plates-check.mjs
 */
import { withSite } from './lib.mjs'

const failures = []
const check = (ok, message) => { if (!ok) failures.push(message) }

await withSite(async (open) => {
  const page = await open('styleguide', { js: false })
  const plate = page.locator('.code-plate').first()
  const colors = await plate.locator('.line span').evaluateAll(spans =>
    new Set(spans.map(s => getComputedStyle(s).color)).size)
  check(colors >= 3, `code is not highlighted without JavaScript (${colors} colors)`)
  const rows = await plate.locator('.line').evaluateAll(lines => new Set(lines.map(l => Math.round(l.getBoundingClientRect().top))).size)
  check(rows === await plate.locator('.line').count(), `code lines do not each render on their own row (${rows} rows)`)
  const text = await plate.locator('pre').innerText()
  check(text.startsWith('*** Settings ***'), `line numbers leak into the code text: ${JSON.stringify(text.slice(0, 20))}`)

  const term = page.locator('.terminal-block').first()
  const visible = async shell => term.locator(`[data-shell=${shell}]`).isVisible()
  check(await visible('bash') && !(await visible('powershell')), 'bash is not the initial tab')
  await term.locator('label.tab-2').click()
  check(!(await visible('bash')) && await visible('powershell'), 'PowerShell tab does not switch without JavaScript')
  const promptText = await term.locator('[data-shell=powershell] pre').innerText()
  check(!promptText.includes('PS>'), 'the prompt is part of the selectable text')

  // Plates built from example files (Shiki HTML) render one row per line too.
  const landing = await open('', { js: false })
  const example = landing.locator('.code-plate').first()
  const exampleRows = await example.locator('.line').evaluateAll(lines => new Set(lines.map(l => Math.round(l.getBoundingClientRect().top))).size)
  check(exampleRows === await example.locator('.line').count(), `example plate lines do not each render on their own row (${exampleRows} rows)`)
  check(await example.locator('pre').evaluate(e => e.innerText.split('\n').filter(Boolean).length) === exampleRows - 1,
    'example plate renders empty extra lines')

  const live = await open('styleguide')
  await live.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await live.locator('.terminal-block [data-shell=bash] .copy-button').click()
  // Windows returns CRLF from the clipboard; what was written is LF.
  const clip = (await live.evaluate(() => navigator.clipboard.readText())).replaceAll('\r\n', '\n')
  check(clip === 'pip install robotframework-doctestlibrary\nrobot compare.robot', `clipboard holds ${JSON.stringify(clip)}`)
})

if (failures.length) {
  console.error(`Plates check failed:\n  - ${failures.join('\n  - ')}`)
  process.exit(1)
}
console.log('Plates check passed.')
