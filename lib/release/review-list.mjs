/*
 * What to review when a new DocTest release is imported:
 * - guides verified against an older version;
 * - when the release note has a "Behavior changes" section: the figures whose
 *   keyword is named in it (in backticks), or every figure when it names none.
 */

const HEADING = /^(#{1,6})\s+(.*)$/

/** The text of the first section whose heading contains "Behavior changes", or null. */
export function behaviorChangesSection(note) {
  const lines = note.replace(/\r\n/g, '\n').split('\n')
  const start = lines.findIndex(l => HEADING.test(l) && /behaviou?r changes/i.test(l))
  if (start < 0) return null
  const level = HEADING.exec(lines[start])[1].length
  const end = lines.findIndex((l, i) => i > start && HEADING.test(l) && HEADING.exec(l)[1].length <= level)
  return lines.slice(start + 1, end < 0 ? undefined : end).join('\n')
}

/** Keyword names that appear in backticks in `text`. */
export function namedKeywords(text, keywordNames) {
  const names = new Map(keywordNames.map(n => [n.toLowerCase(), n]))
  const found = new Set()
  for (const m of text.matchAll(/`([^`]+)`/g)) {
    const name = names.get(m[1].trim().toLowerCase())
    if (name) found.add(name)
  }
  return [...found].sort()
}

function older(a, b) {
  const [x, y] = [a, b].map(v => v.split('.').map(Number))
  return (x[0] - y[0] || x[1] - y[1] || x[2] - y[2]) < 0
}

/**
 * guides: [{ path, title, verified }]; figures: manifest entries;
 * keywordNames: names of all keywords of the new release.
 */
export function reviewList({ version, note, guides, figures, keywordNames }) {
  const staleGuides = guides.filter(g => !g.verified || older(g.verified, version))
  const section = behaviorChangesSection(note)
  if (section === null) return { staleGuides, behaviorChanges: false, keywords: [], figures: [] }
  const keywords = namedKeywords(section, keywordNames)
  const affected = keywords.length ? figures.filter(f => keywords.includes(f.keyword)) : figures
  return { staleGuides, behaviorChanges: true, keywords, figures: affected, allFigures: !keywords.length }
}

export function reviewListMarkdown(list, version) {
  const lines = []
  if (list.behaviorChanges) {
    lines.push(list.allFigures
      ? `- [ ] Regenerate figures: the release note has behavior changes but names no keyword, so review every figure (${list.figures.length}).`
      : `- [ ] Regenerate figures that use ${list.keywords.map(k => `\`${k}\``).join(', ')}: ${list.figures.map(f => `\`${f.id}\``).join(', ') || 'none'}`)
  }
  lines.push(list.staleGuides.length
    ? `- [ ] Review the guides verified before ${version} and update their \`verified\` field:\n${list.staleGuides.map(g => `  - ${g.title} (\`${g.path}\`, verified ${g.verified ?? 'never'})`).join('\n')}`
    : `- Every guide is verified against ${version}.`)
  return lines.join('\n')
}
