/*
 * What changed in the keyword API between two documented versions, per
 * library: keywords added, removed, and changed in signature (arguments,
 * their types or defaults). Reads Libdoc JSON specs.
 */

function signature(kw) {
  return kw.args.map(a => a.repr)
}

/** { [library]: { added: [], removed: [], changed: [{ name, before, after }] } } */
export function keywordDiff(previous, current) {
  const result = {}
  for (const library of new Set([...Object.keys(previous), ...Object.keys(current)])) {
    const before = new Map((previous[library]?.keywords ?? []).map(k => [k.name, k]))
    const after = new Map((current[library]?.keywords ?? []).map(k => [k.name, k]))
    const added = [...after.keys()].filter(n => !before.has(n)).sort()
    const removed = [...before.keys()].filter(n => !after.has(n)).sort()
    const changed = [...after.keys()]
      .filter(n => before.has(n) && JSON.stringify(signature(before.get(n))) !== JSON.stringify(signature(after.get(n))))
      .sort()
      .map(name => ({ name, before: signature(before.get(name)), after: signature(after.get(name)) }))
    if (added.length || removed.length || changed.length) result[library] = { added, removed, changed }
  }
  return result
}

/** The diff as Markdown for a pull request. */
export function keywordDiffMarkdown(diff, fromVersion, toVersion) {
  const libraries = Object.keys(diff)
  if (!libraries.length) return `No keyword was added, removed or changed between ${fromVersion} and ${toVersion}.`
  return libraries.map((library) => {
    const { added, removed, changed } = diff[library]
    const lines = [`#### ${library}`]
    if (added.length) lines.push(`- Added: ${added.map(n => `\`${n}\``).join(', ')}`)
    if (removed.length) lines.push(`- Removed: ${removed.map(n => `\`${n}\``).join(', ')}`)
    for (const c of changed) {
      const gone = c.before.filter(a => !c.after.includes(a))
      const now = c.after.filter(a => !c.before.includes(a))
      lines.push(`- Changed signature: \`${c.name}\`${now.length ? `; added or changed: ${now.map(a => `\`${a}\``).join(', ')}` : ''}${gone.length ? `; removed or changed: ${gone.map(a => `\`${a}\``).join(', ')}` : ''}`)
    }
    return lines.join('\n')
  }).join('\n\n')
}
