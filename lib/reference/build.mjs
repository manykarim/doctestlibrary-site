/*
 * Builds the keyword reference from the Libdoc specs of one release:
 * one payload per library index, keyword page and library-specific type page.
 *
 * Identity rules (design D6):
 * - A keyword is identified by (source, lineno). Its page lives under the
 *   library whose module file is that source; other libraries that expose
 *   it list it as shared.
 * - Libdoc's Standard types (string, integer, ...) get no page. Other types
 *   are identified by name plus their documentation and members; usages are
 *   merged across libraries.
 */
import { createHash } from 'node:crypto'
import { inlineHtml, renderDoc, segmentsText, textOf } from './doc-html.mjs'
import { LIBRARIES, slugify, SUPPORTED_SPEC_VERSIONS } from './libraries.mjs'

const REPO = 'https://github.com/manykarim/robotframework-doctestlibrary'
const INDEX_SECTIONS = { importing: 'importing', keywords: 'keywords', shortcuts: 'keywords' }

export class ReferenceError extends Error {}

function typeText(type) {
  if (!type) return ''
  if (type.union) return type.nested.map(typeText).join(' | ')
  if (type.nested?.length) return `${type.name}[${type.nested.map(typeText).join(', ')}]`
  return type.name
}

function typeNames(type, out = new Set()) {
  if (!type) return out
  if (type.typedoc) out.add(type.typedoc)
  for (const n of type.nested ?? []) typeNames(n, out)
  return out
}

function typeKey(t) {
  const body = JSON.stringify([t.doc, t.members ?? [], t.items ?? []])
  return `${t.name}#${createHash('sha256').update(body).digest('hex').slice(0, 12)}`
}

/**
 * specs: { [libraryName]: libdocSpec }. Returns { index, keywords, types }.
 * `base` is the site's base path, used in links inside documentation HTML.
 */
export async function buildReference(specs, { version, base = '/' }) {
  const libs = LIBRARIES.filter(l => specs[l.name])
  for (const lib of libs) {
    const v = specs[lib.name].specversion
    if (!SUPPORTED_SPEC_VERSIONS.includes(v)) {
      throw new ReferenceError(`${lib.name}-${version}.json has Libdoc spec version ${v}; supported: ${SUPPORTED_SPEC_VERSIONS.join(', ')}`)
    }
  }

  const byModule = new Map(libs.map(l => [l.module, l]))
  const ownerOf = (kw, lib) => byModule.get(kw.source) ?? lib

  // Keyword identities and their page locations.
  const keywordPages = new Map() // id -> { owner, slug, name, kw }
  for (const lib of libs) {
    for (const kw of specs[lib.name].keywords) {
      const id = `${kw.source}:${kw.lineno}`
      const owner = ownerOf(kw, lib)
      if (!keywordPages.has(id) || owner === lib) {
        keywordPages.set(id, { owner, slug: slugify(kw.name), name: kw.name, kw, from: lib })
      }
    }
  }
  for (const owner of libs) {
    const seen = new Map()
    for (const page of keywordPages.values()) {
      if (page.owner !== owner) continue
      if (seen.has(page.slug)) {
        throw new ReferenceError(`${owner.name}: keywords "${seen.get(page.slug)}" and "${page.name}" both have the slug "${page.slug}"`)
      }
      seen.set(page.slug, page.name)
    }
  }
  const keywordPath = page => `keywords/${page.owner.slug}/${page.slug}`

  // Library-specific types, merged across libraries.
  const typePages = new Map() // key -> { slug, typedoc, usages: Map }
  const typeByLibName = new Map() // `${lib}:${name}` -> key
  for (const lib of libs) {
    for (const t of specs[lib.name].typedocs ?? []) {
      if (t.type === 'Standard') continue
      const key = typeKey(t)
      typeByLibName.set(`${lib.name}:${t.name}`, key)
      if (!typePages.has(key)) typePages.set(key, { typedoc: t, usages: new Map() })
      for (const usage of t.usages ?? []) {
        const kw = specs[lib.name].keywords.find(k => k.name === usage)
        const page = kw && keywordPages.get(`${kw.source}:${kw.lineno}`)
        if (page) typePages.get(key).usages.set(keywordPath(page), { library: page.owner.name, keyword: page.name, path: `/${keywordPath(page)}` })
      }
    }
  }
  const typeSlugs = new Map()
  for (const [key, page] of typePages) {
    let slug = slugify(page.typedoc.name)
    for (let n = 2; [...typeSlugs.values()].includes(slug); n++) slug = `${slugify(page.typedoc.name)}-${n}`
    typeSlugs.set(key, slug)
    page.slug = slug
  }
  const typePathFor = (lib, name) => {
    const key = typeByLibName.get(`${lib.name}:${name}`)
    return key ? `keywords/types/${typePages.get(key).slug}` : null
  }

  // Link resolution inside one library's documentation.
  const resolverFor = lib => (target) => {
    const kw = specs[lib.name].keywords.find(k => k.name.toLowerCase() === target.toLowerCase())
    if (kw) return `${base}${keywordPath(keywordPages.get(`${kw.source}:${kw.lineno}`))}`
    const typePath = typePathFor(lib, target.replace(/^type-/, ''))
    if (typePath) return `${base}${typePath}`
    const section = INDEX_SECTIONS[slugify(target)]
    return `${base}keywords/${lib.slug}${section ? `#${section}` : ''}`
  }

  const argInfo = (lib, arg) => ({
    name: arg.name,
    kind: arg.kind,
    required: arg.required,
    default: arg.defaultValue,
    type: typeText(arg.type),
    typeLinks: [...typeNames(arg.type)].map(n => ({ name: n, path: typePathFor(lib, n) && `/${typePathFor(lib, n)}` })).filter(t => t.path),
    repr: arg.repr,
  })

  // Keyword pages.
  const keywords = []
  for (const page of keywordPages.values()) {
    const { kw, owner, from } = page
    const segments = await renderDoc(kw.doc, resolverFor(from))
    keywords.push({
      path: `/${keywordPath(page)}`,
      library: owner.name,
      librarySlug: owner.slug,
      name: kw.name,
      slug: page.slug,
      shortdoc: kw.shortdoc,
      shortdocHtml: inlineHtml(kw.shortdoc),
      args: kw.args.map(a => argInfo(from, a)),
      returnType: typeText(kw.returnType),
      tags: kw.tags ?? [],
      source: kw.source,
      lineno: kw.lineno,
      sourceUrl: kw.source ? `${REPO}/blob/v${version}/${kw.source}#L${kw.lineno}` : null,
      segments,
      sourceTextLength: textOf(kw.doc ?? '').length,
      renderedTextLength: segmentsText(segments).length,
    })
  }

  // Type pages.
  const types = []
  for (const page of typePages.values()) {
    const t = page.typedoc
    const lib = libs.find(l => typeByLibName.get(`${l.name}:${t.name}`))
    types.push({
      path: `/keywords/types/${page.slug}`,
      name: t.name,
      slug: page.slug,
      kind: t.type,
      segments: await renderDoc(t.doc, resolverFor(lib)),
      members: (t.members ?? []).map(m => ({ name: m.name, value: m.value })),
      accepts: t.accepts ?? [],
      usages: [...page.usages.values()].sort((a, b) => a.keyword.localeCompare(b.keyword)),
    })
  }

  // Library indexes.
  const index = {
    version,
    libraries: await Promise.all(libs.map(async (lib) => {
      const spec = specs[lib.name]
      const init = spec.inits?.[0]
      const entries = spec.keywords.map((kw) => {
        const page = keywordPages.get(`${kw.source}:${kw.lineno}`)
        return { name: kw.name, shortdoc: kw.shortdoc, shortdocHtml: inlineHtml(kw.shortdoc), path: `/${keywordPath(page)}`, shared: page.owner !== lib, owner: page.owner.name }
      })
      return {
        name: lib.name,
        slug: lib.slug,
        importName: `DocTest.${lib.name}`,
        archivePrefix: lib.archivePrefix,
        segments: await renderDoc(spec.doc, resolverFor(lib)),
        init: init
          ? { args: init.args.map(a => argInfo(lib, a)), segments: await renderDoc(init.doc, resolverFor(lib)) }
          : null,
        keywords: entries.filter(e => !e.shared),
        shared: entries.filter(e => e.shared),
      }
    })),
    types: types.map(t => ({ name: t.name, path: t.path, kind: t.kind })),
  }

  return { index, keywords, types }
}
