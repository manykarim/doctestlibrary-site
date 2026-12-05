// @vitest-environment happy-dom
import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import CodePlate from '~/components/CodePlate.vue'
import ProsePre from '~/components/content/ProsePre.vue'
import TerminalBlock from '~/components/content/TerminalBlock.vue'
import CopyButton from '~/components/CopyButton.vue'
import { commandsOf, parseSession } from '~/utils/terminal'

// Nuxt globals the components use, as plain stand-ins.
const global = {
  components: { CodePlate, CopyButton },
  stubs: { ClientOnly: { template: '<div><slot /></div>' } },
}

describe('terminal sessions', () => {
  it('copies the commands, without prompts or output', () => {
    const lines = parseSession('$ pip install robotframework-doctestlibrary\nSuccessfully installed\n$ robot suite.robot\n', 'bash')
    expect(commandsOf(lines)).toBe('pip install robotframework-doctestlibrary\nrobot suite.robot')
  })

  it('keeps continued commands together', () => {
    const lines = parseSession('PS> docker run `\n  doctest\nok', 'powershell')
    expect(lines.map(l => l.kind)).toEqual(['command', 'command', 'output'])
    expect(lines[1].continuation).toBe(true)
    expect(commandsOf(lines)).toBe('docker run `\n  doctest')
  })
})

describe('TerminalBlock', () => {
  it('gives each shell a tab and copies only its commands', () => {
    const w = mount(TerminalBlock, {
      props: { bash: '$ echo one\none\n$ echo two\n', powershell: 'PS> echo one\n' },
      global,
    })
    expect(w.findAll('input[type=radio]')).toHaveLength(2)
    expect(w.findAll('label.plate-tab').map(l => l.text())).toEqual(['bash', 'PowerShell'])
    const copies = w.findAllComponents(CopyButton).map(c => c.props('text'))
    expect(copies).toEqual(['echo one\necho two', 'echo one'])
    expect(w.find('[data-shell=bash] .output').attributes('data-prompt')).toBeUndefined()
    expect(w.find('[data-shell=bash] .command').attributes('data-prompt')).toBe('$')
  })

  it('shows a single shell without tabs', () => {
    const w = mount(TerminalBlock, { props: { bash: '$ robot .\n' }, global })
    expect(w.findAll('input[type=radio]')).toHaveLength(0)
    expect(w.find('.plate-tab').text()).toBe('bash')
  })
})

describe('CodePlate', () => {
  it('shows line numbers by default and labels the language', () => {
    const w = mount(CodePlate, { props: { code: 'a\nb\n', language: 'robot' }, global })
    expect(w.classes()).not.toContain('no-numbers')
    expect(w.find('.plate-tab').text()).toBe('Robot Framework')
    expect(w.find('.plate-status').text()).toContain('2 lines')
  })

  it('uses the file name as the tab and copies the raw code', () => {
    const code = '*** Test Cases ***\nT\n    Log    x\n'
    const w = mount(ProsePre, { props: { code, language: 'robot', filename: 'suite.robot' }, global })
    expect(w.find('.plate-tab').text()).toBe('suite.robot')
    expect(w.findComponent(CopyButton).props('text')).toBe(code)
  })
})
