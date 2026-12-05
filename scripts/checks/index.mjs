import { BASE, isLaunched } from '../../site.config.mjs'
import { checkBundle } from './bundle.mjs'
import { checkDenylist } from './denylist.mjs'
import { checkFigures, FIGURE_DIRS } from './figures.mjs'
import { checkMetadata } from './metadata.mjs'
import { checkPaths } from './paths.mjs'
import { checkPreviewMode } from './preview.mjs'
import { checkRedirects } from './redirects.mjs'
import { checkReference, REFERENCE_DIRS } from './reference.mjs'
import { checkTokens } from './tokens.mjs'

export { BASE }

/**
 * Every output check; returns a list of problems, empty when all pass.
 * `only` limits the run to some checks, for tests of one check.
 */
export function runChecks(dir, { base = BASE, launched = isLaunched(), only, referenceDirs = REFERENCE_DIRS, figureDirs = FIGURE_DIRS, contentDir = 'content', redirectsFile = 'content/redirects.yml' } = {}) {
  const checks = {
    paths: () => checkPaths(dir, base),
    metadata: () => checkMetadata(dir),
    preview: () => checkPreviewMode(dir, launched),
    bundle: () => checkBundle(dir),
    tokens: () => checkTokens(dir),
    reference: () => checkReference(dir, referenceDirs),
    figures: () => checkFigures(figureDirs),
    denylist: () => checkDenylist(contentDir),
    redirects: () => checkRedirects(dir, redirectsFile),
  }
  return Object.entries(checks)
    .filter(([name]) => !only || only.includes(name))
    .flatMap(([, run]) => run())
}
