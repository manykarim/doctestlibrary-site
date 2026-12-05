---
title: Review dashboard
description: Review failed DocTest comparisons in doctest-dashboard, accept new references with an audit trail, and gate CI on review state.
section: review
order: 1
verified: 0.37.0
---

DocTest is a Robot Framework library for visual and content testing. Its
companion **doctest-dashboard** is a local web app for reviewing the
comparisons of a test run: look at what changed, accept a change by making
the candidate the new reference, or reject it with the data for a bug
report. It runs as one process with one SQLite file; your references stay
plain files in your repository, so accepting a change produces a normal git
diff.

![The comparison viewer of doctest-dashboard, overlaying candidate on reference with the changed date outlined](/images/dashboard-viewer.png)

## Install and start

The dashboard is the `dashboard` extra; release packages include the web
interface, so Node.js is not needed.

::terminal-block
---
bash: |
  $ python -m pip install "robotframework-doctestlibrary[dashboard]"
  $ doctest-dashboard serve
powershell: |
  PS> python -m pip install "robotframework-doctestlibrary[dashboard]"
  PS> doctest-dashboard serve
---
::

It listens on `127.0.0.1:8008`. `--port` changes the port; `--root DIR`
allows the server to read images from and write references and masks into a
directory (folders of ingested runs are allowed automatically); `--data-dir`
sets where its database lives (default `./.doctest_dashboard/`).

::doc-note{type="warning"}
The server reads and writes files with your permissions. For a shared
instance, start it with `--host 0.0.0.0 --token <secret>` so every request
needs the token, and put it behind your existing access control.
::

## Record what to review

The dashboard reads the **result records** DocTest writes when
`result_json` is on: one JSON file per comparison with status, score,
regions, masks and the rendered pages. Switch them on for every DocTest
library of a run:

::terminal-block
---
bash: |
  $ robot --variable DOCTEST_RESULT_JSON:True tests/
powershell: |
  PS> robot --variable DOCTEST_RESULT_JSON:True tests/
---
::

Then ingest the run — with the command below, by pasting the `output.xml`
path on the start page, or by uploading the results folder in the browser.
Ingesting the same `output.xml` again updates the run.

::terminal-block
---
bash: |
  $ doctest-dashboard ingest results/output.xml
  Ingested run 1: 7 tests, 7 comparisons (7 with sidecar, 0 degraded)
powershell: |
  PS> doctest-dashboard ingest results/output.xml
  Ingested run 1: 7 tests, 7 comparisons (7 with sidecar, 0 degraded)
---
::

Runs without result records can be ingested too, but show only the combined
images from the log ("degraded"). Runs with `embed_screenshots=true` cannot
be reviewed.

## Review

![The run view of doctest-dashboard with failing and passing comparisons and their review state](/images/dashboard-run.png)

A run lists its comparisons with a thumbnail, status and review state. Open
one to compare reference and candidate side by side (`1`), overlaid (`2`),
blinking (`3`), with a swipe (`4`) or highlighted (`5`); `n` and `p` step
through the regions that differ. Zoom with the mouse wheel and pan by
dragging.

Then decide:

- **Accept page** or **Accept document** copies the candidate over the
  reference, like a reference run, and records who, why, and the files'
  hashes before and after.
- **Reject** records the reason; **Download bug data** gives a ZIP with
  reference, candidate, the difference images and the result record.

The **By similarity** view groups failures whose differences are identical,
so one layout change across fifty invoices is one decision. When a newer run
of the same test is ingested, pages whose images changed return to
unresolved; unchanged pages keep their decision.

Comparisons without page images — `Compare Pdf Documents` and the print-job
comparisons — show their findings, and created or missing web baselines show
the capture.

## Gate CI on review

`doctest-dashboard gate` turns review state into an exit code:

| Exit code | Meaning |
|---|---|
| `0` | The run has no unresolved failed comparison |
| `1` | Some failed comparisons are not reviewed yet; they are listed |
| `2` | The run does not exist |

```yaml [ci.yml]
- run: doctest-dashboard ingest results/output.xml
- run: doctest-dashboard gate latest
```

Accepting or rejecting in the dashboard turns a failed gate green on the
next run of the gate.

## Masks

From a detected region, **Add ignore mask** opens the
[mask editor](/docs/review/mask-editor) with a mask over that region.
