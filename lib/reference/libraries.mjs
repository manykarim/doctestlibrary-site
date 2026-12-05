/**
 * The DocTest libraries the reference documents, in display order.
 *
 * - `module`: the file that defines the library, relative to the package root;
 *   a keyword whose Libdoc `source` is this file belongs to this library.
 * - `archivePrefix`: file name prefix of the versioned Libdoc HTML in the
 *   library repository's docs/ (PrintJobTests is published as PrintJobTest).
 */
export const LIBRARIES = [
  { name: 'VisualTest', slug: 'visualtest', module: 'DocTest/VisualTest.py', archivePrefix: 'VisualTest' },
  { name: 'WebVisualTest', slug: 'webvisualtest', module: 'DocTest/WebVisualTest.py', archivePrefix: 'WebVisualTest' },
  { name: 'PdfTest', slug: 'pdftest', module: 'DocTest/PdfTest.py', archivePrefix: 'PdfTest' },
  { name: 'PrintJobTests', slug: 'printjobtests', module: 'DocTest/PrintJobTests.py', archivePrefix: 'PrintJobTest' },
  { name: 'Ai', slug: 'ai', module: 'DocTest/Ai/__init__.py', archivePrefix: 'Ai' },
  { name: 'CapabilityCheck', slug: 'capabilitycheck', module: 'DocTest/CapabilityCheck.py', archivePrefix: null },
]

/** Lowercase, runs of anything but letters and digits as one `-`. */
export function slugify(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
}

/** Libdoc spec versions this generator understands. */
export const SUPPORTED_SPEC_VERSIONS = [3, 4]
