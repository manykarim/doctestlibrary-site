/*
 * Imports the release notes of robotframework-doctestlibrary from its GitHub
 * releases into content/releases/<version>.md. Notes are kept as written;
 * the pages show them as imported, with a link to the release. Uses
 * GITHUB_TOKEN when set. Drafts and pre-releases are skipped.
 *
 *   node scripts/build-releases.mjs
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const REPO = 'manykarim/robotframework-doctestlibrary'
const OUT = 'content/releases'
const headers = { 'accept': 'application/vnd.github+json', 'user-agent': 'doctestlibrary-site' }
if (process.env.GITHUB_TOKEN) headers.authorization = `Bearer ${process.env.GITHUB_TOKEN}`

async function allReleases() {
  const releases = []
  for (let page = 1; ; page++) {
    const response = await fetch(`https://api.github.com/repos/${REPO}/releases?per_page=100&page=${page}`, { headers })
    if (!response.ok) throw new Error(`GitHub releases API: ${response.status} ${await response.text()}`)
    const batch = await response.json()
    releases.push(...batch)
    if (batch.length < 100) return releases
  }
}

const yamlString = value => JSON.stringify(value)

mkdirSync(OUT, { recursive: true })
let count = 0
for (const release of await allReleases()) {
  if (release.draft || release.prerelease) continue
  const version = release.tag_name.replace(/^v/, '')
  if (!/^\d+\.\d+\.\d+$/.test(version)) continue
  const date = (release.published_at ?? release.created_at).slice(0, 10)
  const body = (release.body ?? '').replace(/\r\n/g, '\n').trim()
  const front = [
    '---',
    `title: ${yamlString(`DocTest ${version}`)}`,
    `description: ${yamlString(`Release notes of DocTest ${version}, the Robot Framework library for visual and content testing, released ${date}.`)}`,
    `version: ${yamlString(version)}`,
    `date: ${yamlString(date)}`,
    `url: ${yamlString(release.html_url)}`,
    '---',
    '',
  ].join('\n')
  writeFileSync(join(OUT, `${version}.md`), `${front}${body || '_No release notes._'}\n`)
  count++
}
console.log(`Release notes: ${count} imported into ${OUT}/`)
