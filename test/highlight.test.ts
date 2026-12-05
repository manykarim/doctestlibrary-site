import { describe, expect, it } from 'vitest'
import { getHighlighter, highlight } from '../lib/highlight.mjs'

const SUITE = `*** Settings ***
Library    DocTest.VisualTest

*** Test Cases ***
Compare two images
    Compare Images    reference.png    candidate.png    threshold=\${0.01}
`

describe('build-time highlighting', () => {
  it('tokenizes a complete suite with the Robot Framework grammar', async () => {
    const h = await getHighlighter()
    const tokens = h.codeToTokensBase(SUITE, { lang: 'robot', theme: 'doctest-plate', includeExplanation: true }).flat()
    const scopeOf = (text: string) => tokens.find(t => t.content.includes(text))?.explanation
      ?.flatMap(e => e.scopes.map(s => s.scopeName)).join(' ') ?? ''
    expect(scopeOf('*** Test Cases ***')).toContain('keyword.other.header')
    expect(scopeOf('Compare two images')).toContain('entity.name.function.testcase.name')
    expect(scopeOf('Compare Images')).toContain('entity.name.function.keyword-call')
  })

  it('tokenizes a bare keyword line with the REPL grammar', async () => {
    const h = await getHighlighter()
    const tokens = h.codeToTokensBase('Compare Images    reference.png    candidate.png', {
      lang: 'robot-repl', theme: 'doctest-plate', includeExplanation: true,
    }).flat()
    const call = tokens.find(t => t.content.includes('Compare Images'))
    expect(call?.explanation?.flatMap(e => e.scopes.map(s => s.scopeName)).join(' ')).toContain('keyword-call')
  })

  it('renders colored HTML with the plate theme', async () => {
    const html = await highlight(SUITE, 'robot')
    expect(html).toContain('class="shiki doctest-plate"')
    expect(html).toContain('color:#8CC8FF')
  })
})
