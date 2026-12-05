/**
 * Version tokens in content: `%%doctest%%` and friends stay in the Markdown
 * source and are replaced when a page renders, so editing tools never freeze
 * a number into a file. Values come from content/versions.json, which the
 * release import updates.
 */
import versions from '../../content/versions.json'

export const TOKEN = /%%([a-z][\w-]*)%%/g
export const VERSION_TOKENS: Record<string, string> = versions

export function resolveText(text: string, tokens: Record<string, string> = VERSION_TOKENS): string {
  return text.replace(TOKEN, (match, name: string) => tokens[name] ?? match)
}

/** A copy of a parsed content tree (any JSON shape) with every string resolved. */
export function resolveTokens<T>(node: T, tokens: Record<string, string> = VERSION_TOKENS): T {
  if (typeof node === 'string') return resolveText(node, tokens) as T
  if (Array.isArray(node)) return node.map(n => resolveTokens(n, tokens)) as T
  if (node && typeof node === 'object') {
    return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, resolveTokens(v, tokens)])) as T
  }
  return node
}
