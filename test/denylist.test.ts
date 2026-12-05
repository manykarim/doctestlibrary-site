import { describe, expect, it } from 'vitest'
import { runChecks } from '../scripts/checks/index.mjs'
import { fakeSite } from './helpers'

describe('other-tools denylist', () => {
  it('passes content that describes DocTest only', () => {
    const dir = fakeSite({ 'docs/a.md': 'DocTest compares images.' })
    expect(runChecks('.', { only: ['denylist'], contentDir: dir })).toEqual([])
  })

  it('names authored content that mentions another tool', () => {
    const dir = fakeSite({ 'docs/a.md': 'Faster than Percy.' })
    expect(runChecks('.', { only: ['denylist'], contentDir: dir })).toEqual([
      'content/docs/a.md: names another tool ("Percy"); describe DocTest instead of comparing',
    ])
  })

  it('does not check imported release notes', () => {
    const dir = fakeSite({ 'releases/1.0.0.md': 'Fixed a Percy-style diff.' })
    expect(runChecks('.', { only: ['denylist'], contentDir: dir })).toEqual([])
  })
})
