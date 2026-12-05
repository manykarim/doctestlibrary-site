/*
 * Lists the archived keyword documentation of older releases into
 * content/archive.json, from the library repository's docs/ directory on
 * GitHub. Uses GITHUB_TOKEN when set (CI); works without it at a lower rate
 * limit. Run by the release import; commit the result.
 *
 *   node scripts/build-archive.mjs
 */
import { writeFileSync } from 'node:fs'
import { archiveVersions } from '../lib/reference/archive.mjs'
import { LIBRARIES } from '../lib/reference/libraries.mjs'

const API = 'https://api.github.com/repos/manykarim/robotframework-doctestlibrary/contents/docs?ref=main'
const headers = { 'accept': 'application/vnd.github+json', 'user-agent': 'doctestlibrary-site' }
if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`

const response = await fetch(API, { headers })
if (!response.ok) throw new Error(`GitHub contents API: ${response.status} ${await response.text()}`)
const names = (await response.json()).map(entry => entry.name)

const libraries = Object.fromEntries(LIBRARIES.map(lib => [lib.name, archiveVersions(names, lib.archivePrefix)]))
writeFileSync('content/archive.json', `${JSON.stringify({ libraries }, null, 2)}\n`)
console.log(Object.entries(libraries).map(([name, v]) => `${name}: ${v.length}`).join(', '))
