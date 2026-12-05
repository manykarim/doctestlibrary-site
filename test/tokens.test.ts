import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { readTokens } from './lib/tokens'

const COLOR_LITERAL = /#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|oklch|lab|lch)\(/i

// Authored styles only: tokens.css defines colors, app/generated is build output.
function authoredFiles(dir = 'app'): string[] {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter(e => e.isFile() && /\.(vue|css|ts)$/.test(e.name))
    .map(e => join(e.parentPath, e.name).split('\\').join('/'))
    .filter(f => !f.endsWith('assets/css/tokens.css') && !f.startsWith('app/generated/'))
}

describe('design tokens', () => {
  it('no color literal outside tokens.css', () => {
    const offenders = authoredFiles().flatMap((file) => {
      const text = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/g, '')
      return text.split('\n')
        .map((line, i) => [line, i + 1] as const)
        .filter(([line]) => COLOR_LITERAL.test(line.replace(/(?:href|to)="#[^"]*"/g, '')))
        .map(([line, n]) => `${file}:${n}: ${line.trim()}`)
    })
    expect(offenders).toEqual([])
  })

  it('both dark blocks define the same values', () => {
    const { darkMedia, darkChoice } = readTokens()
    expect(darkChoice).toEqual(darkMedia)
  })

  it('dark redefines only tokens that light defines, and never the plates', () => {
    const { light, darkChoice } = readTokens()
    for (const name of Object.keys(darkChoice)) {
      expect(light).toHaveProperty(name)
      expect(name.startsWith('plate-')).toBe(false)
    }
  })
})
