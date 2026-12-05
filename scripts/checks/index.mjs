import { BASE, isLaunched } from '../../site.config.mjs'
import { checkBundle } from './bundle.mjs'
import { checkMetadata } from './metadata.mjs'
import { checkPaths } from './paths.mjs'
import { checkPreviewMode } from './preview.mjs'
import { checkReference, REFERENCE_DIRS } from './reference.mjs'
import { checkTokens } from './tokens.mjs'

export { BASE }

/**
 * Every output check; returns a list of problems, empty when all pass.
 * `only` limits the run to some checks, for tests of one check.
 */
export function runChecks(dir, { base = BASE, launched = isLaunched(), only, referenceDirs = REFERENCE_DIRS } = {}) {
  const checks = {
    paths: () => checkPaths(dir, base),
    metadata: () => checkMetadata(dir),
    preview: () => checkPreviewMode(dir, launched),
    bundle: () => checkBundle(dir),
    tokens: () => checkTokens(dir),
    reference: () => checkReference(dir, referenceDirs),
  }
  return Object.entries(checks)
    .filter(([name]) => !only || only.includes(name))
    .flatMap(([, run]) => run())
}
