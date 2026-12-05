/** Shapes of the generated keyword reference (lib/reference/build.mjs). */
export interface Segment { type: 'html' | 'code', html: string, code?: string }
export interface TypeLink { name: string, path: string }
export interface Arg {
  name: string
  kind: string
  required: boolean
  default: string | null
  type: string
  typeLinks: TypeLink[]
  repr: string
}
export interface KeywordEntry { name: string, shortdoc: string, shortdocHtml: string, path: string, shared: boolean, owner: string }
export interface LibraryIndex {
  name: string
  slug: string
  importName: string
  archivePrefix: string | null
  segments: Segment[]
  init: { args: Arg[], segments: Segment[] } | null
  keywords: KeywordEntry[]
  shared: KeywordEntry[]
  archive: { version: string, url: string }[]
}
export interface ReferenceIndex { version: string, libraries: LibraryIndex[], types: { name: string, path: string, kind: string }[] }
export interface KeywordPage {
  path: string
  library: string
  librarySlug: string
  name: string
  shortdoc: string
  shortdocHtml: string
  args: Arg[]
  returnType: string
  tags: string[]
  sourceUrl: string | null
  segments: Segment[]
}
export interface TypePage {
  path: string
  name: string
  kind: string
  segments: Segment[]
  members: { name: string, value: string }[]
  accepts: string[]
  usages: { library: string, keyword: string, path: string }[]
}

/** How an argument is passed, in words; empty for the usual positional-or-named. */
export function argKind(kind: string): string {
  return {
    POSITIONAL_ONLY: 'positional only',
    NAMED_ONLY: 'named only',
    VAR_POSITIONAL: 'any number of positional',
    VAR_NAMED: 'any number of named',
  }[kind] ?? ''
}

/** The argument as written in a call signature: *args and **kwargs keep their stars. */
export function argLabel(arg: Arg): string {
  if (arg.kind === 'VAR_POSITIONAL') return `*${arg.name}`
  if (arg.kind === 'VAR_NAMED') return `**${arg.name}`
  return arg.name
}
