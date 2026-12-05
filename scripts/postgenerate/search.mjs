import { join } from 'node:path'
import * as pagefind from 'pagefind'

/*
 * Builds the Pagefind search index into <dir>/pagefind/. Only content marked
 * data-pagefind-body is indexed (guides, keyword and type pages, release
 * notes, landing and community); headers, navigation and the style guide are
 * not. Keyword pages weight their name (data-pagefind-weight) so a query for
 * a keyword name finds the keyword first.
 */
export async function writeSearchIndex(dir) {
  const { index, errors } = await pagefind.createIndex({ forceLanguage: 'en' })
  if (errors.length) throw new Error(`Pagefind: ${errors.join('; ')}`)
  const added = await index.addDirectory({ path: dir })
  if (added.errors.length) throw new Error(`Pagefind: ${added.errors.join('; ')}`)
  await index.writeFiles({ outputPath: join(dir, 'pagefind') })
  await pagefind.close()
  return added.page_count
}
