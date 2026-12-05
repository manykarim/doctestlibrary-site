import { describe, expect, it } from 'vitest'
import { runChecks } from '../scripts/checks/index.mjs'
import { fakeSite } from './helpers'

describe('bundle check', () => {
  it('passes client chunks without grammars', () => {
    const dir = fakeSite({ '_nuxt/app.js': 'export const a = 1' })
    expect(runChecks(dir, { only: ['bundle'] })).toEqual([])
  })

  it('fails a client chunk that carries the Robot Framework grammar', () => {
    const dir = fakeSite({ '_nuxt/leak.js': 'const g = {"scopeName":"source.robotframework"}' })
    expect(runChecks(dir, { only: ['bundle'] })).toEqual([
      '_nuxt/leak.js: client chunk contains source.robotframework (highlighting must stay at build time)',
    ])
  })
})
