import { checkMetadata } from './metadata.mjs'
import { checkPaths } from './paths.mjs'

export const BASE = '/doctestlibrary-site/'

/** Every output check; returns a list of problems, empty when all pass. */
export function runChecks(dir, base = BASE) {
  return [
    ...checkPaths(dir, base),
    ...checkMetadata(dir),
  ]
}
