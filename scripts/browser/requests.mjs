/*
 * Lists every request a page makes and fails if one leaves the site origin.
 *
 *   node scripts/browser/requests.mjs <path>
 */
import { withSite } from './lib.mjs'

const path = process.argv[2] ?? ''
await withSite(async (open, origin) => {
  const page = await open(path)
  const foreign = page.requested.filter(u => !u.startsWith(origin) && !u.startsWith('data:'))
  console.log(`${page.requested.length} requests; fonts: ${page.requested.filter(u => u.endsWith('.woff2')).length}`)
  if (foreign.length) {
    console.error(`Requests outside ${origin}:\n  ${foreign.join('\n  ')}`)
    process.exitCode = 1
  }
  else {
    console.log('No request left the site origin.')
  }
})
