import { chromium } from 'playwright-core'
import { BASE } from '../../site.config.mjs'
import { startServer } from '../serve.mjs'

/** An installed Chrome or Edge; playwright-core downloads nothing. */
export async function launchBrowser() {
  for (const channel of ['chrome', 'msedge']) {
    try {
      return await chromium.launch({ channel })
    }
    catch {}
  }
  throw new Error('Neither Chrome nor Edge is installed.')
}

/**
 * Runs `fn(open)` against the generated site served on a local port, where
 * `open(path, options)` returns a loaded page. Closes everything afterwards.
 */
export async function withSite(fn, port = 4174) {
  const server = await startServer(port)
  const browser = await launchBrowser()
  const origin = `http://localhost:${port}`
  try {
    return await fn(async (path, { width = 1280, dark = false, js = true } = {}) => {
      const context = await browser.newContext({
        viewport: { width, height: 900 },
        colorScheme: dark ? 'dark' : 'light',
        javaScriptEnabled: js,
      })
      const page = await context.newPage()
      page.requested = []
      page.on('request', r => page.requested.push(r.url()))
      await page.goto(`${origin}${BASE}${path.replace(/^\//, '')}`, { waitUntil: 'networkidle' })
      return page
    }, origin)
  }
  finally {
    await browser.close()
    server.close()
  }
}
