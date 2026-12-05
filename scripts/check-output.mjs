/*
 * Checks over the generated site. Run after `pnpm generate`; exits non-zero
 * and lists every problem when a check fails.
 *
 *   node scripts/check-output.mjs [dir]    (default: .output/public)
 */
import { resolve } from 'node:path'
import { runChecks } from './checks/index.mjs'

const dir = resolve(process.argv[2] ?? '.output/public')
const problems = runChecks(dir)
if (problems.length) {
  console.error(`Output check failed with ${problems.length} problem(s):`)
  for (const p of problems) console.error(`  - ${p}`)
  process.exit(1)
}
console.log('Output check passed.')
