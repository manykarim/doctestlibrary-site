import { describe, expect, it } from 'vitest'
import { mdcToMarkdown, splitFrontmatter, twin } from '../lib/markdown-twin.mjs'
import { runChecks } from '../scripts/checks/index.mjs'
import { fakeSite } from './helpers'

const ctx = {
  resolve: (t: string) => t.replace(/%%doctest%%/g, '9.9.9'),
  example: (path: string) => `*** Test Cases ***\nT ${path}\n`,
  figure: (id: string) => (id === 'f'
    ? { caption: 'Cap.', keyword: 'Compare Images', args: ['a.png', 'b.png'], verdict: 'fail', alt: 'Alt.' }
    : undefined),
}

describe('Markdown twins', () => {
  it('turns terminal blocks into shell blocks without losing prompts', () => {
    const md = mdcToMarkdown('::terminal-block\n---\nbash: |\n  $ pip install x==%%doctest%%\npowershell: |\n  PS> pip install x\n---\n::', ctx)
    expect(md).toBe('```bash\n$ pip install x==9.9.9\n```\n\n```powershell\nPS> pip install x\n```')
  })

  it('inlines example files as code blocks', () => {
    expect(mdcToMarkdown('::example-file{path="concepts/masks.robot"}\n::', ctx))
      .toBe('```robot [masks.robot]\n*** Test Cases ***\nT concepts/masks.robot\n```')
  })

  it('describes figures with their call, verdict and description', () => {
    expect(mdcToMarkdown('::comparison-figure{id="f"}\n::', ctx))
      .toBe('> **Figure:** Cap. (`Compare Images    a.png    b.png` fails.) Alt.')
  })

  it('turns notes into labelled block quotes and version markers into text', () => {
    expect(mdcToMarkdown('::doc-note{type="limit"}\nLine one\nline two\n::\n\nNew :since{v="0.37.0"}', ctx))
      .toBe('> **Known limit:** Line one\n> line two\n\nNew (since 0.37.0)')
  })

  it('leaves no unresolved token or component syntax', () => {
    const md = mdcToMarkdown('::card-grid\n:::card{title="A" to="/x"}\nBody %%doctest%%\n:::\n::', ctx)
    expect(md).not.toMatch(/%%|^:+/m)
    expect(md).toContain('**A** (/x): Body 9.9.9')
  })

  it('heads a twin with its title and the page it mirrors', () => {
    expect(twin({ title: 'T', description: 'D', url: 'https://x/y/', body: 'B' })).toBe('# T\n\nSource: https://x/y/\n\nD\n\nB\n')
    expect(splitFrontmatter('---\ntitle: X\n---\nBody').data.title).toBe('X')
  })
})

describe('redirect check', () => {
  it('names a redirect whose target is not generated', () => {
    const site = fakeSite({ 'docs/new/index.html': '', 'redirects.yml': 'docs/old: docs/new\ndocs/gone: docs/missing\n' })
    expect(runChecks(site, { only: ['redirects'], redirectsFile: `${site}/redirects.yml` })).toEqual([
      `${site}/redirects.yml: redirect "docs/gone" points to "docs/missing", which is not generated`,
    ])
  })
})
