import { describe, expect, it } from 'vitest'
import { contrast, readTokens } from './lib/tokens'

// Every token used for text, and every ground it can sit on.
const TEXT = ['ink', 'dim', 'faint', 'accent', 'section', 'pass', 'fail']
const GROUNDS = ['paper', 'chrome', 'panel']
const PLATE_TEXT = ['plate-ink', 'plate-dim', 'plate-accent', 'plate-green', 'plate-red', 'plate-yellow', 'plate-blue']
const AA = 4.5

const { light, dark } = readTokens()

describe.each([['light', light], ['dark', dark]] as const)('%s theme meets WCAG AA', (_, t) => {
  it.each(TEXT.flatMap(text => GROUNDS.map(ground => [text, ground])))('%s on %s', (text, ground) => {
    expect(contrast(t[text], t[ground])).toBeGreaterThanOrEqual(AA)
  })

  it.each(['accent', 'pass', 'fail'])('on-accent on %s (buttons, verdict chips)', (ground) => {
    expect(contrast(t['on-accent'], t[ground])).toBeGreaterThanOrEqual(AA)
  })

  it.each(PLATE_TEXT)('%s on plate-bg', (text) => {
    expect(contrast(t[text], t['plate-bg'])).toBeGreaterThanOrEqual(AA)
  })
})
