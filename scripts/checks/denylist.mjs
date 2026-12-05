import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join, relative, sep } from 'node:path'

/*
 * The site describes what DocTest does and does not compare it with other
 * tools (Robot Framework Voice and Writing Principles: no comparisons that
 * cannot be verified). Authored content may not name these tools. Imported
 * text — release notes, Libdoc — is not checked.
 */
export const OTHER_TOOLS = [
  'Applitools', 'Percy', 'Chromatic', 'BackstopJS', 'reg-suit', 'Happo', 'Wraith',
  'Galen', 'Sikuli', 'LambdaTest', 'BrowserStack', 'Visualping', 'Lost Pixel', 'Argos CI',
]

const AUTHORED_EXCLUDE = ['releases/', 'libdoc/']

export function checkDenylist(contentDir = 'content') {
  if (!existsSync(contentDir)) return []
  const problems = []
  const files = readdirSync(contentDir, { recursive: true, withFileTypes: true })
    .filter(e => e.isFile() && e.name.endsWith('.md'))
    .map(e => relative(contentDir, join(e.parentPath, e.name)).split(sep).join('/'))
    .filter(f => !AUTHORED_EXCLUDE.some(prefix => f.startsWith(prefix)))
  for (const file of files) {
    const text = readFileSync(join(contentDir, file), 'utf8')
    for (const tool of OTHER_TOOLS) {
      if (new RegExp(`\\b${tool.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(text)) {
        problems.push(`content/${file}: names another tool ("${tool}"); describe DocTest instead of comparing`)
      }
    }
  }
  return problems
}
