/*
 * Steps that run on the generated output, after `nuxt generate`.
 *
 *   node scripts/postgenerate.mjs [dir]    (default: .output/public)
 */
import { copyFileSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { BASE, SITE_URL, isLaunched } from '../site.config.mjs'
import { writeDiscoveryFiles } from './postgenerate/discovery.mjs'
import { writeSearchIndex } from './postgenerate/search.mjs'
import { writeRedirects, writeTwins } from './postgenerate/twins.mjs'

const dir = resolve(process.argv[2] ?? '.output/public')
const version = JSON.parse(readFileSync('content/versions.json', 'utf8')).doctest

// GitHub Pages serves 404.html for unknown paths. Nuxt's own 404.html is an
// empty client shell; the prerendered not-found page works without scripts.
// The not-found directory stays: the copied page loads its payload from there.
copyFileSync(join(dir, 'not-found', 'index.html'), join(dir, '404.html'))

const redirects = writeRedirects(dir, { base: BASE, siteUrl: SITE_URL })
const twins = writeTwins(dir, { siteUrl: SITE_URL, version })
writeDiscoveryFiles(dir, SITE_URL, isLaunched())
const pages = await writeSearchIndex(dir)

console.log(`Post-generate (${isLaunched() ? 'launched' : 'preview'}): ${redirects.length} redirects, ${twins} Markdown files, search index of ${pages} pages.`)
