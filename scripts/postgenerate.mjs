/*
 * Steps that run on the generated output, after `nuxt generate`.
 *
 *   node scripts/postgenerate.mjs [dir]    (default: .output/public)
 */
import { copyFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { SITE_URL, isLaunched } from '../site.config.mjs'
import { writeDiscoveryFiles } from './postgenerate/discovery.mjs'

const dir = resolve(process.argv[2] ?? '.output/public')

// GitHub Pages serves 404.html for unknown paths. Nuxt's own 404.html is an
// empty client shell; the prerendered not-found page works without scripts.
// The not-found directory stays: the copied page loads its payload from there.
copyFileSync(join(dir, 'not-found', 'index.html'), join(dir, '404.html'))

writeDiscoveryFiles(dir, SITE_URL, isLaunched())
console.log(`Post-generate steps done (${isLaunched() ? 'launched' : 'preview'}).`)
