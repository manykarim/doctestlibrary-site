/*
 * Languages and theme for build-time syntax highlighting (Shiki), shared by
 * Nuxt Content (nuxt.config.ts) and the keyword-reference transform.
 *
 * The Robot Framework grammars are vendored from RobotCode (Apache-2.0, see
 * NOTICE and syntaxes/.pinned-commit). `robot` fences are complete suites,
 * `robot-repl` fences bare keyword lines without section headers.
 *
 * Nothing here may be imported by client code: the grammars are 260 KB.
 * scripts/checks/bundle.mjs fails the build if they reach a client chunk.
 */
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const read = f => JSON.parse(readFileSync(fileURLToPath(new URL(`../syntaxes/${f}`, import.meta.url)), 'utf8'))

export const robotSuite = { ...read('robotframework.tmLanguage.json'), name: 'robot', aliases: ['robotframework'] }
export const robotRepl = { ...read('robotframework-repl.tmLanguage.json'), name: 'robot-repl', aliases: ['robotframework-repl'] }
export const plateTheme = read('doctest-plate.theme.json')

export const BUNDLED_LANGS = ['python', 'yaml', 'json', 'bash', 'shellscript', 'powershell', 'xml', 'html', 'css', 'toml', 'ini']
export const LANGS = [robotSuite, robotRepl, ...BUNDLED_LANGS]
