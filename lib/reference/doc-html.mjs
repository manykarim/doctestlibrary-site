/*
 * Libdoc documentation HTML → safe HTML for the site, split into prose and
 * code segments so code can render in a CodePlate.
 *
 * - Markup outside an allowlist is removed: no scripts, event handlers,
 *   styles or javascript: URLs.
 * - Libdoc's internal links (`#Keyword%20Name`) point at the keyword's page
 *   on the site, `#Section` at the library index. Links carry the base path,
 *   because this HTML is inserted as-is and never passes the router.
 * - <pre> blocks are Robot Framework examples; their text is highlighted at
 *   build time with the keyword-line grammar.
 */
import sanitizeHtml from 'sanitize-html'
import { highlight } from '../highlight.mjs'

const ALLOWED = {
  allowedTags: ['p', 'a', 'b', 'i', 'em', 'strong', 'code', 'pre', 'ul', 'ol', 'li',
    'table', 'thead', 'tbody', 'tr', 'th', 'td', 'br', 'h2', 'h3', 'h4', 'span', 'blockquote', 'hr'],
  allowedAttributes: { a: ['href', 'title'], td: ['colspan', 'rowspan'], th: ['colspan', 'rowspan'], h2: ['id'], h3: ['id'], h4: ['id'] },
  allowedSchemes: ['http', 'https', 'mailto'],
  allowProtocolRelative: false,
}

const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': '\'', '&#x27;': '\'', '&nbsp;': ' ' }

export function decodeEntities(text) {
  return text.replace(/&(?:amp|lt|gt|quot|nbsp|#39|#x27);/g, m => ENTITIES[m])
}

/** Visible text of an HTML fragment, whitespace collapsed. */
export function textOf(html) {
  return decodeEntities(html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
}

/**
 * Rewrites `href` values. `resolve(target)` maps a Libdoc anchor (decoded,
 * e.g. "Compare Images") to a site path, or returns undefined.
 */
function rewriteLinks(html, resolve) {
  return html.replace(/href="#([^"]*)"/g, (match, anchor) => {
    const target = decodeURIComponent(decodeEntities(anchor))
    const path = resolve(target)
    return path ? `href="${path}"` : match
  })
}

/**
 * Sanitized, link-rewritten segments: { type: 'html', html } and
 * { type: 'code', code, html } where `html` is highlighted.
 */
export async function renderDoc(html, resolve) {
  const safe = sanitizeHtml(rewriteLinks(html ?? '', resolve), ALLOWED)
  const segments = []
  let rest = safe
  for (;;) {
    const start = rest.indexOf('<pre>')
    if (start < 0) break
    const end = rest.indexOf('</pre>', start)
    const before = rest.slice(0, start).trim()
    if (before) segments.push({ type: 'html', html: before })
    const code = decodeEntities(rest.slice(start + 5, end).replace(/<[^>]+>/g, '')).replace(/^\n+|\s+$/g, '')
    segments.push({ type: 'code', code, html: await highlight(code, 'robot-repl') })
    rest = rest.slice(end + 6)
  }
  if (rest.trim()) segments.push({ type: 'html', html: rest.trim() })
  return segments
}

/**
 * A Libdoc short description as safe inline HTML: ``code`` and `code` become
 * <code>, *bold* becomes <strong>; everything else is escaped text.
 */
export function inlineHtml(text) {
  const escaped = (text ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return escaped
    .replace(/``(.+?)``|`([^`]+)`/g, (_, a, b) => `<code>${a ?? b}</code>`)
    .replace(/\*([^*\s][^*]*)\*/g, '<strong>$1</strong>')
}

/** Text of rendered segments, for the lost-content check. */
export function segmentsText(segments) {
  return segments.map(s => (s.type === 'code' ? s.code : textOf(s.html))).join(' ').replace(/\s+/g, ' ').trim()
}
