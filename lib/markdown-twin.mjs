/*
 * Plain-Markdown copies ("twins") of the site's pages, for readers and tools
 * that want text instead of HTML (/raw/<path>.md, listed in /llms.txt).
 * MDC components are turned into ordinary Markdown: figures into their
 * caption and description, example files into code blocks, terminal blocks
 * into shell blocks, notes into block quotes.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse as parseYaml } from 'yaml'

const NOTE_LABELS = { note: 'Note', tip: 'Tip', warning: 'Warning', limit: 'Known limit' }

/** Frontmatter and body of a Markdown file. */
export function splitFrontmatter(text) {
  const m = /^---\n([\s\S]*?)\n---\n?/.exec(text.replace(/\r\n/g, '\n'))
  return m ? { data: parseYaml(m[1]) ?? {}, body: text.replace(/\r\n/g, '\n').slice(m[0].length) } : { data: {}, body: text }
}

function attrs(source) {
  const out = {}
  for (const m of (source ?? '').matchAll(/(\w+)="([^"]*)"/g)) out[m[1]] = m[2]
  return out
}

/**
 * Converts the MDC components the site uses into Markdown.
 * `ctx.figure(id)` returns a manifest entry; `ctx.example(path)` the file text;
 * `ctx.resolve(text)` replaces version tokens.
 */
export function mdcToMarkdown(body, ctx) {
  let out = body

  // Terminal blocks: YAML with bash/powershell sessions → one shell block per shell.
  out = out.replace(/::terminal-block\n---\n([\s\S]*?)\n---\n::/g, (_, yaml) => {
    const sessions = parseYaml(yaml)
    return Object.entries(sessions)
      .filter(([shell]) => shell === 'bash' || shell === 'powershell')
      .map(([shell, text]) => `\`\`\`${shell}\n${String(text).replace(/\n$/, '')}\n\`\`\``)
      .join('\n\n')
  })

  out = out.replace(/::example-file\{([^}]*)\}\n::/g, (_, a) => {
    const { path } = attrs(a)
    const lang = path.endsWith('.robot') ? 'robot' : path.split('.').pop()
    return `\`\`\`${lang} [${path.split('/').pop()}]\n${ctx.example(path).replace(/\n$/, '')}\n\`\`\``
  })

  out = out.replace(/::comparison-figure\{([^}]*)\}\n::/g, (_, a) => {
    const figure = ctx.figure(attrs(a).id)
    if (!figure) return ''
    const verdict = figure.verdict === 'pass' ? 'passes' : 'fails'
    return `> **Figure:** ${figure.caption} (\`${[figure.keyword, ...figure.args].join('    ')}\` ${verdict}.) ${figure.alt}`
  })

  out = out.replace(/::doc-note(?:\{([^}]*)\})?\n([\s\S]*?)\n::/g, (_, a, text) => {
    const { type = 'note', title } = attrs(a)
    const label = title || NOTE_LABELS[type] || 'Note'
    return text.split('\n').map((line, i) => `> ${i === 0 ? `**${label}:** ` : ''}${line}`).join('\n')
  })

  out = out.replace(/:since\{v="([^"]+)"\}/g, '(since $1)')

  // Landing components: keep their text, drop the wrappers.
  out = out.replace(/^:+page-hero\{([^}]*)\}\n/gm, (_, a) => `# ${attrs(a).title}\n\n`)
  out = out.replace(/^:+card\{([^}]*)\}\n/gm, (_, a) => `**${attrs(a).title}**${attrs(a).to ? ` (${attrs(a).to})` : ''}: `)
  out = out.replace(/^:btn\{([^}]*)\}\[([^\]]*)\]\n?/gm, (_, a, text) => `- [${text}](${attrs(a).to})\n`)
  out = out.replace(/^:+[\w-]+(\{[^}]*\})?\n/gm, '')
  out = out.replace(/^:+$/gm, '')

  return ctx.resolve(out).replace(/\n{3,}/g, '\n\n').trim()
}

/** A twin: title, the HTML page it mirrors, then the converted body. */
export function twin({ title, description, url, body }) {
  return `# ${title}\n\nSource: ${url}\n\n${description ? `${description}\n\n` : ''}${body}\n`
}

/** Reads an example file the way the site shows it. */
export function exampleReader(dir = 'examples') {
  return path => readFileSync(join(dir, path), 'utf8').replace(/\r\n/g, '\n')
}
