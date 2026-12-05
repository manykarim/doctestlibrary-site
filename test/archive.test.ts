import { describe, expect, it } from 'vitest'
import { archiveUrl, archiveVersions, olderThan } from '../lib/reference/archive.mjs'

const FILES = [
  'VisualTest.html',
  'VisualTest-0.30.0.html',
  'VisualTest-0.30.0.dev1.html',
  'VisualTest-0.24.0rc9.html',
  'VisualTest_0.24.0rc1.html',
  'VisualTest-0.37.0.html',
  'VisualTest-0.9.1.html',
  'WebVisualTest-0.34.0.html',
  'PrintJobTest-0.37.0.html',
  'VisualTest.libspec',
]

describe('archive list', () => {
  it('keeps final releases only, newest first', () => {
    expect(archiveVersions(FILES, 'VisualTest')).toEqual(['0.37.0', '0.30.0', '0.9.1'])
  })

  it('uses the published prefix, not the module name', () => {
    expect(archiveVersions(FILES, 'PrintJobTest')).toEqual(['0.37.0'])
    expect(archiveVersions(FILES, 'PrintJobTests')).toEqual([])
  })

  it('lists nothing for a library without archived files', () => {
    expect(archiveVersions(FILES, null)).toEqual([])
    expect(olderThan(archiveVersions(FILES, 'WebVisualTest'), '0.34.0')).toEqual([])
  })

  it('shows only releases older than the documented one, and links to the archived file', () => {
    expect(olderThan(['0.37.0', '0.30.0'], '0.37.0')).toEqual(['0.30.0'])
    expect(archiveUrl('VisualTest', '0.30.0')).toBe('https://manykarim.github.io/robotframework-doctestlibrary/VisualTest-0.30.0.html')
  })
})
