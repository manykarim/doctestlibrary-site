import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { parse as parseYaml } from 'yaml'

/** Every redirect in the list points at a page the site generates. */
export function checkRedirects(dir, file = 'content/redirects.yml') {
  if (!existsSync(file)) return []
  return Object.entries(parseYaml(readFileSync(file, 'utf8')) ?? {})
    .filter(([, to]) => !existsSync(join(dir, to.replace(/^\/|\/$/g, ''), 'index.html')))
    .map(([from, to]) => `${file}: redirect "${from}" points to "${to}", which is not generated`)
}
