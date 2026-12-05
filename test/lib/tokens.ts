import { readFileSync } from 'node:fs'

export type Tokens = Record<string, string>

function parseBlock(body: string): Tokens {
  const out: Tokens = {}
  for (const m of body.matchAll(/--([\w-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim()
  return out
}

function block(css: string, selector: string): string {
  const start = css.indexOf(`${selector} {`)
  if (start < 0) throw new Error(`tokens.css has no block for ${selector}`)
  const open = css.indexOf('{', start)
  return css.slice(open + 1, css.indexOf('}', open))
}

/** Light tokens, and the two dark blocks (system preference, explicit choice). */
export function readTokens(path = 'app/assets/css/tokens.css') {
  const css = readFileSync(path, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')
  const light = parseBlock(block(css, ':root'))
  const darkMedia = parseBlock(block(css, ':root:not([data-theme="light"])'))
  const darkChoice = parseBlock(block(css, ':root[data-theme="dark"]'))
  return { light, darkMedia, darkChoice, dark: { ...light, ...darkChoice } }
}

function luminance(hex: string): number {
  const h = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map(i => Number.parseInt(h.slice(i, i + 2), 16) / 255)
    .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** WCAG 2.2 contrast ratio of two #rrggbb colors. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}
