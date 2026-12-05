# Contributing

Thank you for improving the DocTest documentation. Most changes are one
Markdown file in a pull request.

## Editing a guide

Guides live in `content/docs/`. Each starts with frontmatter:

```yaml
---
title: Masks
description: Exclude dates, IDs and other changing content from a comparison.
section: concepts
order: 3
verified: 0.37.0
---
```

- `title` and `description` are required; the build fails without them.
- `verified` is the DocTest version you checked the page against. Update it
  only after you checked every option, default and command on that version.
- Write `%%doctest%%` where the current DocTest version should appear.
- Write to the [Robot Framework Voice and Writing Principles](#writing-style):
  say what something does, state limits and versions, and avoid comparisons
  with other tools.

## Writing style

The site follows the Robot Framework Voice and Writing Principles v0.7:
clear, direct, practical, grounded and human. In practice:

- Put the point first. Every page must make sense to someone who arrives
  from a search engine.
- State rules, defaults and limits explicitly; use examples to confirm them.
- Separate requirements, recommendations and options, and give the reason
  for a recommendation.
- Use American spelling outside code, names and quotations.
- Do not compare DocTest with other tools.

A pull request that adds or rewrites a page records the core checklist and
the checklist for its page type (Technical for guides and reference, Website
for the landing and community pages).

## Generated content

Do not edit these by hand; they are produced by scripts:

| Path | Produced by |
|---|---|
| `content/libdoc/` | `scripts/fetch-libdoc.sh <version>` |
| `content/releases/` | `scripts/build-releases.ts` |
| `content/archive.json` | `scripts/build-archive.ts` |
| `public/figures/`, `figures/manifest.json` | `python figures/regenerate.py` |

## Release updates

`.github/workflows/library-release.yml` checks once a day (when the
repository variable `RELEASE_SYNC` is `true`) for a new DocTest
release that is installable from PyPI and opens a pull request with the new
keyword reference, release note and a list of guides and figures to review.
Pull requests opened by the workflow do not trigger the normal checks; the
import run itself runs `pnpm verify` and links its result in the pull
request. Re-run the `site` workflow on the branch if you push changes.

### When the schedule stops

GitHub disables scheduled workflows in a public repository after 60 days
without activity. If the release check has not run for a while:

1. Open **Actions → Library release** in the repository.
2. If a banner says the workflow is disabled, select **Enable workflow**.
3. Select **Run workflow** to catch up immediately.

The on-demand run works even while the schedule is disabled.

## Figures

The comparison figures on the site come from real DocTest runs. Never edit
an image in `public/figures/` by hand; the build compares every figure and
input with the hashes in `figures/manifest.json` and fails on a difference.

To regenerate all figures (for example after a DocTest release changed how
comparisons behave):

1. Install the system tools DocTest needs for the inputs: Tesseract,
   Ghostscript and GhostPCL, on PATH.
2. Set `robotframework-doctestlibrary==<version>` in `figures/requirements.txt`.
3. Create the environment and run the figures:

   ```bash
   python -m venv figures/.venv
   figures/.venv/bin/python -m pip install -r figures/requirements.txt
   figures/.venv/bin/python figures/regenerate.py
   ```

   On Windows, use `figures\.venv\Scripts\python` instead of
   `figures/.venv/bin/python`.

`regenerate.py` runs `figures/generate.robot`, which calls the keyword of
every definition in `figures/figures.yaml` and fails if a verdict differs
from the expected one. Only then does `figures/build.py` write the images
and the manifest. Review the changed images in the pull request.

To add a figure: add its input files to `figures/inputs/` with an entry in
`figures/inputs/SOURCES.md`, add a definition to `figures/figures.yaml` and a
test row to `figures/generate.robot`, regenerate, and reference it from a
guide with `::comparison-figure{id="<id>"}`. The inputs are recreated with
`python figures/make_inputs.py <path to robotframework-doctestlibrary/testdata>`.

Other images under `public/` need an entry in `public/images/SOURCES.md`.
