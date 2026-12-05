import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { splitFrontmatter } from '../lib/markdown-twin.mjs'
import { keywordDiff, keywordDiffMarkdown } from '../lib/release/keyword-diff.mjs'
import { behaviorChangesSection, reviewList, reviewListMarkdown } from '../lib/release/review-list.mjs'

const kw = (name: string, ...args: string[]) => ({ name, args: args.map(repr => ({ repr })) })

describe('keyword diff', () => {
  const before = { VisualTest: { keywords: [kw('Compare Images', 'reference_image: str', 'candidate_image: str'), kw('Old Keyword')] } }
  const after = { VisualTest: { keywords: [kw('Compare Images', 'reference_image: str', 'candidate_image: str', 'check_color: bool = True'), kw('New Keyword')] } }

  it('reports added, removed and changed keywords per library', () => {
    expect(keywordDiff(before, after)).toEqual({
      VisualTest: {
        added: ['New Keyword'],
        removed: ['Old Keyword'],
        changed: [{ name: 'Compare Images', before: ['reference_image: str', 'candidate_image: str'], after: ['reference_image: str', 'candidate_image: str', 'check_color: bool = True'] }],
      },
    })
  })

  it('names the added argument in the pull request text', () => {
    const md = keywordDiffMarkdown(keywordDiff(before, after), '1.0.0', '1.1.0')
    expect(md).toContain('#### VisualTest')
    expect(md).toContain('- Changed signature: `Compare Images`; added or changed: `check_color: bool = True`')
  })

  it('says when nothing changed', () => {
    expect(keywordDiffMarkdown(keywordDiff(before, before), '1.0.0', '1.0.1')).toBe('No keyword was added, removed or changed between 1.0.0 and 1.0.1.')
  })
})

describe('review list', () => {
  const figures = [{ id: 'a', keyword: 'Compare Images' }, { id: 'b', keyword: 'Compare Pdf Documents' }, { id: 'c', keyword: 'Compare Print Job Text' }]
  const guides = [{ path: 'content/docs/a.md', title: 'A', verified: '0.37.0' }, { path: 'content/docs/b.md', title: 'B', verified: '0.38.0' }]
  const keywordNames = ['Compare Images', 'Compare Pdf Documents', 'Compare Print Job Text', 'Image Should Contain Template']

  it('lists figures of keywords named in the real 0.37.0 behavior changes', () => {
    const note = splitFrontmatter(readFileSync('content/releases/0.37.0.md', 'utf8')).body
    expect(behaviorChangesSection(note)).toContain('Masks apply only to their page')
    const list = reviewList({ version: '0.38.0', note, guides, figures, keywordNames })
    expect(list.keywords).toEqual(['Compare Images', 'Compare Pdf Documents', 'Image Should Contain Template'])
    expect(list.figures.map(f => f.id)).toEqual(['a', 'b'])
    expect(list.staleGuides.map(g => g.title)).toEqual(['A'])
    expect(reviewListMarkdown(list, '0.38.0')).toContain('- [ ] Regenerate figures that use `Compare Images`')
  })

  it('has no regenerate item when the note has no behavior changes', () => {
    const list = reviewList({ version: '0.38.0', note: '## Fixes\n\n- `Compare Images` is faster.', guides, figures, keywordNames })
    expect(list.behaviorChanges).toBe(false)
    expect(reviewListMarkdown(list, '0.38.0')).not.toContain('Regenerate')
    expect(reviewListMarkdown(list, '0.38.0')).toContain('Review the guides verified before 0.38.0')
  })

  it('lists every figure when the behavior changes name no keyword', () => {
    const list = reviewList({ version: '0.38.0', note: '### Behaviour changes\n\nRendering is sharper.\n\n### Fixes\n- `Compare Images`', guides, figures, keywordNames })
    expect(list.figures).toHaveLength(3)
    expect(reviewListMarkdown(list, '0.38.0')).toContain('names no keyword, so review every figure (3)')
  })
})
