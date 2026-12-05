# Launch review

Review of the site against the four capability specs of the OpenSpec change
`documentation-site` (robotframework-doctestlibrary), on the deployed preview
at <https://manykarim.github.io/doctestlibrary-site/>, 2026-12-05. Evidence is
an automated check (run by `pnpm verify` or CI unless marked local), a browser
check in `scripts/browser/`, or a manual check on the deployed site.

## documentation-site

| Scenario | Result | Evidence |
|---|---|---|
| Deep link loads directly | Pass | Live: `/docs/concepts/masks` with and without JavaScript, styled, no request ≥ 400 |
| Root-relative reference is rejected | Pass | `checks/paths.mjs`, tests for `href`, `src`, `srcset`, `url()` |
| Preview build | Pass | `checks/preview.mjs` on every build; live `robots.txt` disallows |
| Launched build | Pass | `SITE_LAUNCHED=true pnpm verify` (local), test `preview-mode.test.ts` |
| Archived keyword HTML still resolves | Pass | Live: `robotframework-doctestlibrary/VisualTest.html` → 200 |
| Launch guides are present | Pass | 13 guides under `/docs/` |
| Renamed guide | Pass | Live: `/docs/masks/` → `/docs/concepts/masks/` without JavaScript (local browser check) |
| Redirect target missing | Pass | `checks/redirects.mjs`, test in `markdown-twin.test.ts` |
| Quick start is self-contained | Pass | Verbatim run in a fresh environment against the live downloads; CI job `examples` |
| Metadata is required | Pass | `checks/metadata.mjs` |
| Reader arrives from search | Pass | Every guide opens with "DocTest is a Robot Framework library…" (review) |
| Review records the checklists | Pass | PR #6 records core and page-type checklists per page |
| AI guide states that AI is optional | Pass | `/docs/ai`: each feature, what it sends, works without the extra |
| Other tools are not compared | Pass | `checks/denylist.mjs` |
| Tolerance guide names its limits | Pass | `/docs/concepts/tolerances` rendering-noise limit |
| Verified version is shown | Pass | `Verified` component on every guide (`verified: 0.37.0`) |
| Copying a terminal block | Pass | `plates-check.mjs` (local) |
| Highlighting without client scripts | Pass | `plates-check.mjs` without JavaScript; bundle check |
| Stored choice applies before paint | Pass | `theme-check.mjs` (local) |
| Contrast is verified | Pass | `contrast.test.ts`, light and dark |
| One keyword per library (search) | Pass | `search-check.mjs` (local), 6 of 6 first |
| Markdown twin of a guide | Pass | Live `/raw/docs/concepts/masks.md`, no unresolved token |
| Release twin with a dotted version | Pass | Live `/raw/releases/0.37.0.md`, listed in `llms.txt` |
| Unknown path | Pass | Live `/docs/does-not-exist` → 404 with "Page not found" and links |
| Guide without scripts | Pass | `layout-check.mjs` and live check without JavaScript |
| Launch audit (Lighthouse mobile) | Pass | Landing 99/100, tolerances guide 98/100, `Compare Images` 98/100 (performance/accessibility) |
| Broken internal link blocks deploy | Pass | PR #2: verify failed, deploy skipped |
| Pull request build is downloadable | Pass | `site-preview` artifact on every PR |

## documentation-keyword-reference

| Scenario | Result | Evidence |
|---|---|---|
| Every keyword has a page or a shared entry | Pass | `checks/reference.mjs` |
| Unexpected Libdoc format | Pass | `reference.test.ts` |
| Source link of Compare Images | Pass | Links `blob/v0.37.0/DocTest/VisualTest.py#L308`, resolves |
| Library without a Libdoc version | Pass | Version from the package (`fetch-libdoc.sh`) |
| Compare Images page | Pass | 22 argument rows including `**kwargs` |
| Slug collision | Pass | `reference.test.ts` |
| Library index lists keywords | Pass | `/keywords/printjobtests`: 15 keywords and overview |
| Overview missing | Pass | `reference-check.test.ts` |
| WebVisualTest lists Compare Images as shared | Pass | 3 own, 22 shared; no `/keywords/webvisualtest/compare-images` |
| Same name, different definition | Pass | `reference.test.ts` |
| AssertionOperator | Pass | One type page, usages across libraries |
| Older VisualTest release | Pass | 0.30.0 links to the archived file; pre-releases not listed |
| Release without archived file | Pass | WebVisualTest lists only 0.34.0–0.36.0 |
| Print-job prefix | Pass | `archive.test.ts` |
| Internal link resolves to a site page | Pass | `reference.test.ts` |
| Hostile markup is removed | Pass | `reference.test.ts` |
| Lost content fails the build | Pass | `reference-check.test.ts` (90 %) |

## documentation-figures

| Scenario | Result | Evidence |
|---|---|---|
| Regenerating all figures | Pass | `python figures/regenerate.py` from a fresh environment |
| Unexpected verdict | Pass | Changed `expect` fails the run (local) |
| Movement accepted | Pass | `badge-moved`, visual-pass |
| PDF content comparison | Pass | `invoice-content`, findings |
| Manifest entry for the color-only figure | Pass | `figures/manifest.json` |
| Image replaced by hand | Pass | `figures-check.test.ts` |
| Screenshot without origin | Pass | `figures-check.test.ts` |
| Reader toggles regions | Pass | `figures-check.mjs` without JavaScript (local) |
| Outlines match the image at any width | Pass | `figures-check.mjs` at 375 px (local) |
| Screen reader on a figure | Pass | `figures-check.mjs`: accessible description from the manifest |

## documentation-release-sync

| Scenario | Result | Evidence |
|---|---|---|
| Nothing new | Pass | Run 47533200200: "Up to date" |
| Release not yet on PyPI | Pass | Run 47533216863 (9.9.9): no pull request, success |
| Import already waiting | Pass | Run 47534436722: "already open; nothing changed" |
| Release import | Pass | Run 47534219236 (forced 0.36.0) opened PR #12 with diff, review list and run link; closed unmerged |
| Verification fails on import | Pass | Run 47533575648 failed in "Verify the site"; no pull request |
| Keyword argument added | Pass | `release.test.ts` |
| Behavior change names Compare Images | Pass | `release.test.ts` on the 0.37.0 note |
| Behavior change without keyword names | Pass | `release.test.ts` |
| No behavior changes | Pass | `release.test.ts` |

## Other launch checks

- External links: 136 unique URLs, all answer 2xx or 3xx (one-off check).
- The library's `README.md` and `docs/*.md` have not changed since the
  content pass started (library `main` at `d4f3d91`), so nothing needed
  porting.
