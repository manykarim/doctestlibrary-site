import { createHighlighter } from 'shiki'
import { LANGS, plateTheme } from './languages.mjs'

let highlighter

/** One shared Shiki instance with the site's languages and plate theme. */
export async function getHighlighter() {
  highlighter ??= await createHighlighter({ themes: [plateTheme], langs: LANGS })
  return highlighter
}

/** Highlighted HTML (<pre class="shiki">) for `code` in `lang`. */
export async function highlight(code, lang) {
  const h = await getHighlighter()
  return h.codeToHtml(code, { lang, theme: plateTheme.name })
}
