/*
 * Older releases of each library's keyword documentation, as published by the
 * library repository's own Pages site (docs/<prefix>-<version>.html).
 * Only final releases are listed; pre-releases (rc, dev) and other file names
 * are ignored.
 */
export const ARCHIVE_BASE = 'https://manykarim.github.io/robotframework-doctestlibrary/'

function compareVersions(a, b) {
  const pa = a.split('.').map(Number)
  const pb = b.split('.').map(Number)
  for (let i = 0; i < 3; i++) {
    if (pa[i] !== pb[i]) return pa[i] - pb[i]
  }
  return 0
}

/** Final-release versions among `fileNames` for `prefix`, newest first. */
export function archiveVersions(fileNames, prefix) {
  if (!prefix) return []
  const pattern = new RegExp(String.raw`^${prefix}-(\d+\.\d+\.\d+)\.html$`)
  return fileNames
    .map(name => pattern.exec(name)?.[1])
    .filter(Boolean)
    .sort((a, b) => compareVersions(b, a))
}

/** Versions older than `current`, for the archive list of a library page. */
export function olderThan(versions, current) {
  return versions.filter(v => compareVersions(v, current) < 0)
}

export function archiveUrl(prefix, version) {
  return `${ARCHIVE_BASE}${prefix}-${version}.html`
}
