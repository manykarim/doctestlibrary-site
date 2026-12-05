/**
 * Terminal sessions as written in content: a line starting with the shell's
 * prompt is a command, any other line is output. Commands may continue on
 * the next line with a trailing `\` (bash) or backtick (PowerShell).
 */
export type Shell = 'bash' | 'powershell'
/** `continuation`: a command line that continues the previous one (no prompt). */
export interface TerminalLine { kind: 'command' | 'output', text: string, continuation?: boolean }

export const PROMPTS: Record<Shell, string> = { bash: '$', powershell: 'PS>' }
export const SHELL_LABELS: Record<Shell, string> = { bash: 'bash', powershell: 'PowerShell' }

export function parseSession(text: string, shell: Shell): TerminalLine[] {
  const prompt = `${PROMPTS[shell]} `
  const lines: TerminalLine[] = []
  let continued = false
  for (const raw of text.replace(/\n$/, '').split('\n')) {
    if (continued) {
      lines.push({ kind: 'command', text: raw, continuation: true })
    }
    else if (raw.startsWith(prompt)) {
      lines.push({ kind: 'command', text: raw.slice(prompt.length) })
    }
    else {
      lines.push({ kind: 'output', text: raw })
    }
    continued = lines.at(-1)!.kind === 'command' && /[\\`]$/.test(raw)
  }
  return lines
}

/** What the copy action puts on the clipboard: the commands, nothing else. */
export function commandsOf(lines: TerminalLine[]): string {
  return lines.filter(l => l.kind === 'command').map(l => l.text).join('\n')
}
