/*
 * Writes the Markdown twins (/raw/...), /llms.txt and /llms-full.txt, and the
 * redirect pages listed in content/redirects.yml, into the generated site.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, sep } from 'node:path'
import { parse as parseYaml } from 'yaml'
import { exampleReader, mdcToMarkdown, splitFrontmatter, twin } from '../../lib/markdown-twin.mjs'
import { decodeEntities } from '../../lib/reference/doc-html.mjs'
import { SECTIONS } from '../../lib/sections.mjs'

const write = (dir, path, text) => {
  mkdirSync(dirname(join(dir, path)), { recursive: true })
  writeFileSync(join(dir, path), text)
}

function markdownFiles(root) {
  return readdirSync(root, { recursive: true, withFileTypes: true })
    .filter(e => e.isFile() && e.name.endsWith('.md'))
    .map(e => relative(root, join(e.parentPath, e.name)).split(sep).join('/'))
}

const compareVersions = (a, b) => {
  const [x, y] = [a, b].map(v => v.split('.').map(Number))
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]
}

/** Libdoc documentation segments (sanitized HTML and code) as Markdown. */
function segmentsToMarkdown(segments) {
  return segments.map((s) => {
    if (s.type === 'code') return `\`\`\`robot-repl\n${s.code}\n\`\`\``
    let html = s.html
    html = html.replace(/<table>([\s\S]*?)<\/table>/g, (_, rows) => {
      const lines = [...rows.matchAll(/<tr>([\s\S]*?)<\/tr>/g)].map(r =>
        `| ${[...r[1].matchAll(/<t[hd][^>]*>([\s\S]*?)<\/t[hd]>/g)].map(c => c[1].replace(/\s+/g, ' ').trim()).join(' | ')} |`)
      if (lines.length) lines.splice(1, 0, `|${' --- |'.repeat(lines[0].split(' | ').length)}`)
      return `\n${lines.join('\n')}\n`
    })
    html = html.replace(/<code>([\s\S]*?)<\/code>/g, '`$1`')
      .replace(/<(b|strong)>([\s\S]*?)<\/\1>/g, '**$2**')
      .replace(/<(i|em)>([\s\S]*?)<\/\1>/g, '*$2*')
      .replace(/<a href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g, '[$2]($1)')
      .replace(/<li>/g, '- ').replace(/<\/li>/g, '\n')
      .replace(/<\/p>|<br\s*\/?>/g, '\n\n')
      .replace(/<[^>]+>/g, '')
    return decodeEntities(html).replace(/\n{3,}/g, '\n\n').trim()
  }).join('\n\n')
}

export function writeTwins(dir, { siteUrl, version }) {
  const resolve = text => text.replace(/%%doctest%%/g, version)
  const manifest = JSON.parse(readFileSync('figures/manifest.json', 'utf8'))
  const ctx = { resolve, example: exampleReader(), figure: id => manifest.figures.find(f => f.id === id) }
  const page = path => `${siteUrl}/${path}`
  const entries = { guides: [], keywords: [], releases: [] }

  // Landing and community.
  for (const [file, path] of [['content/index.md', ''], ['content/community.md', 'community/']]) {
    const { data, body } = splitFrontmatter(readFileSync(file, 'utf8'))
    const name = path ? path.replace(/\/$/, '') : 'index'
    write(dir, `raw/${name}.md`, twin({ title: data.title, description: data.description, url: page(path), body: mdcToMarkdown(body, ctx) }))
  }

  // Guides, in reading order.
  const guides = markdownFiles('content/docs').map((file) => {
    const { data, body } = splitFrontmatter(readFileSync(join('content/docs', file), 'utf8'))
    return { file, data, body, path: `docs/${file.replace(/\.md$/, '')}` }
  }).sort((a, b) => SECTIONS.findIndex(s => s.id === a.data.section) - SECTIONS.findIndex(s => s.id === b.data.section) || a.data.order - b.data.order)
  for (const g of guides) {
    const verified = g.data.verified ? `\n\n_Verified with DocTest ${g.data.verified}._` : ''
    const text = twin({ title: g.data.title, description: g.data.description, url: page(`${g.path}/`), body: mdcToMarkdown(g.body, ctx) + verified })
    write(dir, `raw/${g.path}.md`, text)
    entries.guides.push({ title: g.data.title, description: g.data.description, raw: `raw/${g.path}.md`, text })
  }

  // One twin per library reference, with all its keywords.
  const refDir = 'app/generated/reference'
  const index = JSON.parse(readFileSync(join(refDir, 'index.json'), 'utf8'))
  for (const lib of index.libraries) {
    const overview = splitFrontmatter(readFileSync(`content/libraries/${lib.slug}.md`, 'utf8'))
    const parts = [mdcToMarkdown(overview.body, ctx), `## Importing\n\n\`\`\`robot\n*** Settings ***\nLibrary    ${lib.importName}\n\`\`\``]
    if (lib.init?.args.length) {
      parts.push(`| Argument | Type | Default |\n| --- | --- | --- |\n${lib.init.args.map(a => `| \`${a.name}\` | ${a.type || '—'} | ${a.default ?? (a.required ? 'required' : '—')} |`).join('\n')}`)
    }
    for (const entry of lib.keywords) {
      const kw = JSON.parse(readFileSync(join(refDir, `${entry.path.replace(/^\/keywords\//, 'keywords/')}.json`), 'utf8'))
      const args = kw.args.length
        ? `| Argument | Type | Default |\n| --- | --- | --- |\n${kw.args.map(a => `| \`${a.name}\` | ${a.type || '—'} | ${a.default ?? (a.required ? 'required' : '—')} |`).join('\n')}`
        : 'No arguments.'
      parts.push(`## ${kw.name}\n\nSource: ${siteUrl}${kw.path}/\n\n${args}\n\n${segmentsToMarkdown(kw.segments)}`)
    }
    if (lib.shared.length) {
      parts.push(`## Shared keywords\n\n${lib.name} also includes these keywords, documented with ${lib.shared[0].owner}:\n\n${lib.shared.map(k => `- [${k.name}](${siteUrl}${k.path}/)`).join('\n')}`)
    }
    const text = twin({ title: `${lib.name} keywords (DocTest ${version})`, url: page(`keywords/${lib.slug}/`), body: parts.join('\n\n') })
    write(dir, `raw/keywords/${lib.slug}.md`, text)
    entries.keywords.push({ title: `${lib.name} keywords`, description: overview.data.summary, raw: `raw/keywords/${lib.slug}.md`, text })
  }

  // Release notes, newest first.
  const releases = markdownFiles('content/releases').map((file) => {
    const { data, body } = splitFrontmatter(readFileSync(join('content/releases', file), 'utf8'))
    return { data, body, version: String(data.version) }
  }).sort((a, b) => compareVersions(b.version, a.version))
  for (const r of releases) {
    const text = twin({ title: r.data.title, description: `Imported from ${r.data.url}`, url: page(`releases/${r.version}/`), body: r.body.trim() })
    write(dir, `raw/releases/${r.version}.md`, text)
    entries.releases.push({ title: r.data.title, description: `Released ${r.data.date}`, raw: `raw/releases/${r.version}.md`, text })
  }

  const list = items => items.map(e => `- [${e.title}](${siteUrl}/${e.raw})${e.description ? `: ${e.description}` : ''}`).join('\n')
  const header = [
    '# DocTest',
    '',
    '> DocTest is a Robot Framework library that compares images, PDFs, print jobs and web pages with an approved reference and reports what changed.',
    '',
    `These pages describe DocTest ${version}. Install with \`pip install robotframework-doctestlibrary\`; PDFs need no other tools, OCR needs Tesseract, PostScript and PCL need Ghostscript and GhostPCL.`,
    'Every link is the Markdown copy of a page; its "Source" line names the HTML page.',
    'Source code and issues: https://github.com/manykarim/robotframework-doctestlibrary',
  ].join('\n')
  write(dir, 'llms.txt', `${header}\n\n## Guides\n\n${list(entries.guides)}\n\n## Keyword reference\n\n${list(entries.keywords)}\n\n## Optional\n\n${list(entries.releases)}\n`)
  write(dir, 'llms-full.txt', `${header}\n\n${[...entries.guides, ...entries.keywords].map(e => e.text).join('\n---\n\n')}`)
  return entries.guides.length + entries.keywords.length + entries.releases.length + 2
}

/** Redirect pages for content/redirects.yml; returns the list of [from, to]. */
export function writeRedirects(dir, { base, siteUrl }) {
  const file = 'content/redirects.yml'
  if (!existsSync(file)) return []
  const redirects = Object.entries(parseYaml(readFileSync(file, 'utf8')) ?? {})
  for (const [from, to] of redirects) {
    const target = `${base}${to.replace(/^\/|\/$/g, '')}/`
    write(dir, `${from.replace(/^\/|\/$/g, '')}/index.html`, `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<title>Moved to ${to}</title>
<meta name="description" content="This page moved to ${to}.">
<meta http-equiv="refresh" content="0; url=${target}">
<link rel="canonical" href="${siteUrl}/${to.replace(/^\/|\/$/g, '')}/">
<meta name="robots" content="noindex">
</head><body><p>This page moved to <a href="${target}">${to}</a>.</p></body></html>
`)
  }
  return redirects
}
