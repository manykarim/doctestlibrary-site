import { createHighlighter } from 'shiki'
import { LANGS, plateTheme } from './languages.mjs'

let highlighter

/** One shared Shiki instance with the site's languages and plate theme. */
export async function getHighlighter() {
  highlighter ??= await createHighlighter({ themes: [plateTheme], langs: LANGS })
  return highlighter
}

/**
 * Highlighted HTML (<pre class="shiki">) for `code` in `lang`. Lines are
 * block elements in the plates, so the newlines Shiki puts between them, and
 * a trailing newline, are removed; they would render as empty lines.
 */
export async function highlight(code, lang) {
  const h = await getHighlighter()
  return h.codeToHtml(code.replace(/\n+$/, ''), { lang, theme: plateTheme.name })
    .replace(/<\/span>\n<span class="line">/g, '</span><span class="line">')
}
