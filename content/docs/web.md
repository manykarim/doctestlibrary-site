---
title: Web apps
description: Visual regression tests for web applications with DocTest.WebVisualTest — capture pages and elements through Browser library or SeleniumLibrary and compare them with named baselines.
section: web
order: 1
verified: 0.37.0
---

DocTest is a Robot Framework library for visual and content testing.
`DocTest.WebVisualTest` captures the current page, or one element, through
the web library your suite already uses — Browser library or
SeleniumLibrary — and compares the capture with a **baseline** image stored
under a name you choose. It has no dependency on either web library; it
drives whichever one the suite imports.

## Setup

Install DocTest and one web library. Browser library needs its browsers
installed once with `rfbrowser init`.

::terminal-block
---
bash: |
  $ python -m pip install robotframework-doctestlibrary robotframework-browser
  $ rfbrowser init
powershell: |
  PS> python -m pip install robotframework-doctestlibrary robotframework-browser
  PS> rfbrowser init
---
::

The extras `[browser]` and `[selenium]` install the web library together with
DocTest.

## A first test

::example-file{path="web/baselines.robot"}
::

`Compare Page To Baseline` captures the page — the full scrollable page with
Browser library, the viewport with SeleniumLibrary (`full_page=${False}`) —
and `Compare Element To Baseline` captures one element.
`ignore_elements` masks the elements its locators match, here a clock that
shows a new time on every load.

## Baselines

- Baselines are PNG files at `{baseline_directory}/{name}.png`. Commit them
  with your tests. Names are reduced to `A–Z a–z 0–9 . _ -`, so they cannot
  leave the baseline directory.
- **First run:** a missing baseline is created from the capture and the test
  passes with a warning. Review the created files before committing them.
- **In CI:** with `on_missing_baseline=fail` — as an import argument, per call,
  or with `--variable DOCTEST_ON_MISSING_BASELINE:fail` — a missing baseline
  fails the keyword and nothing is stored, so a mistyped name cannot pass. A
  per-call value wins over the import argument, which wins over the variable.
- **Updating:** run with `--variable REFERENCE_RUN:True` to replace every
  baseline with a fresh capture, or accept single failures in the
  [review dashboard](/docs/review/dashboard).
- **Per browser and viewport:** `split_baselines_by=browser,viewport` keeps one
  baseline per configuration, at
  `visual_baselines/{browser}/{viewport}/{name}.png`.

## Keeping tests stable

Start with what keeps the comparison strict, and use tolerances last:

1. **Masks** for content that changes legitimately — `ignore_elements` by
   locator, or `mask` with coordinates. Masks are read from the live page on
   every capture; the baseline stays unmasked.
2. **Stable rendering:** the same browser build, fonts, viewport and device
   pixel ratio for baselines and runs. Containers help. Browser library
   captures are taken with animations off and CSS scale, so animations and
   high-DPI screens do not cause differences.
3. **Strict comparison** (`threshold=0`, the default) for everything else.

When a comparison fails, the page is captured and compared again until
`retry_timeout` (default `3s`) expires, so pages that settle late still pass;
`retry_timeout=0` turns retries off. Real changes still fail with the last
capture.

::doc-note{type="limit"}
`ignore_antialiasing` and pixel budgets (`max_diff_pixels`, `max_diff_ratio`)
accept font-rendering noise between browsers, but cannot tell it from a
changed character: a price changing from `19.99` to `19.98` can pass with
`ignore_antialiasing=${True}` alone. Use them for cross-browser smoke checks,
not for pages whose values matter. See [tolerances](/docs/concepts/tolerances).
::

All options of `Compare Images` — `mask`, `threshold`, `move_tolerance`,
`check_color` and the others — work with the web keywords.

## DOM analysis

With `dom_analysis=${True}`, a description of the page's visible elements —
roles, labels, values and text — is stored next to each baseline and compared
on every run. The result, unchanged or changed with a summary, is recorded
with the comparison. With `accept_rendering_only=${True}` as well, a failing
pixel comparison whose DOM is unchanged passes with a warning, and the
failure stays recorded for review. Changes to text, structure or values are
never accepted this way.

::doc-note{type="limit"}
DOM analysis cannot see content drawn in a canvas or SVG; a change there
leaves the DOM unchanged.
::

## Reviewing failures

With `result_json=true` at import, or `--variable DOCTEST_RESULT_JSON:True`,
every comparison writes a result record with the capture context — library,
browser, viewport, device pixel ratio and URL. The
[review dashboard](/docs/review/dashboard) lists them, shows the differences,
and creates or updates baselines when you accept a result.
