import { describe, expect, it } from 'vitest'
import { resolveText, resolveTokens } from '~/utils/tokens'

describe('version tokens', () => {
  it('replaces known tokens in text', () => {
    expect(resolveText('pip install robotframework-doctestlibrary==%%doctest%%', { doctest: '0.37.0' }))
      .toBe('pip install robotframework-doctestlibrary==0.37.0')
  })

  it('leaves unknown tokens visible, so the output check can catch them', () => {
    expect(resolveText('%%nope%%', { doctest: '1' })).toBe('%%nope%%')
  })

  it('resolves every string in a parsed tree, code included', () => {
    const tree = { type: 'minimark', value: [['p', {}, 'DocTest %%doctest%%'], ['pre', { code: 'x==%%doctest%%' }, ['code', {}, '%%doctest%%']]] }
    expect(JSON.stringify(resolveTokens(tree, { doctest: '9' }))).not.toContain('%%')
  })
})
