/*
 * Serves the generated site the way GitHub Pages does: under the project
 * path, `index.html` for directories, `404.html` (status 404) for anything
 * else. For local review and browser checks.
 *
 *   node scripts/serve.mjs [port]    (default 4173)
 */
import { createReadStream, existsSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { extname, join, normalize, resolve } from 'node:path'
import { BASE } from '../site.config.mjs'

const ROOT = resolve('.output/public')
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml', '.md': 'text/markdown; charset=utf-8',
}

export function startServer(port = 4173) {
  const server = createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost')
    if (!url.pathname.startsWith(BASE)) {
      res.writeHead(302, { location: BASE }).end()
      return
    }
    const rel = normalize(decodeURIComponent(url.pathname.slice(BASE.length)))
    let file = join(ROOT, rel)
    if (!file.startsWith(ROOT)) return res.writeHead(400).end()
    if (existsSync(file) && statSync(file).isDirectory()) {
      if (!url.pathname.endsWith('/')) {
        res.writeHead(301, { location: `${url.pathname}/` }).end()
        return
      }
      file = join(file, 'index.html')
    }
    let status = 200
    if (!existsSync(file)) {
      file = join(ROOT, '404.html')
      status = 404
    }
    res.writeHead(status, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' })
    createReadStream(file).pipe(res)
  })
  return new Promise(ok => server.listen(port, () => ok(server)))
}

if (process.argv[1]?.endsWith('serve.mjs')) {
  const port = Number(process.argv[2] ?? 4173)
  await startServer(port)
  console.log(`Serving .output/public at http://localhost:${port}${BASE}`)
}
