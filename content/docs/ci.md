---
title: CI
description: Run DocTest suites in CI — system tools, Docker, parallel runs with pabot, reference runs, result records and a review gate.
section: ci
order: 1
verified: 0.37.0
---

DocTest is a Robot Framework library for visual and content testing. This
guide covers what a CI job needs to run DocTest suites and how to keep their
results reviewable.

## Install the system tools

On Ubuntu, one step installs the tools DocTest uses; GhostPCL is only needed
for PCL files and is not packaged, so download it from Artifex if you need
it:

```yaml [ci.yml]
- run: sudo apt-get update && sudo apt-get install -y tesseract-ocr ghostscript libzbar0 libdmtx0b
- run: python -m pip install robotframework-doctestlibrary
- run: robot --outputdir results tests/
```

Start the job with `Check DocTest Environment` from `DocTest.CapabilityCheck`
to see in the log which tools were found, before a test fails on a missing
one.

## Docker

The library repository contains a `Dockerfile` with Tesseract, Ghostscript,
GhostPCL and the barcode libraries. Build it from a clone of the repository
and run your suites in it:

::terminal-block
---
bash: |
  $ docker build -t robotframework-doctest .
  $ docker run -t -v "$PWD":/opt/test -w /opt/test robotframework-doctest robot tests/
powershell: |
  PS> docker build -t robotframework-doctest .
  PS> docker run -t -v "${PWD}:/opt/test" -w /opt/test robotframework-doctest robot tests/
---
::

Rendering and OCR can differ slightly between versions of Ghostscript and
Tesseract. Create references with the same image you use in CI.

## Parallel runs with pabot

DocTest suites run in parallel with [pabot](https://pabot.org/). Screenshots
are written to each process's own output folder, so let pabot copy them next
to the merged log:

```bash
pabot --testlevelsplit --processes 8 --artifacts png,jpg,pdf,xml --artifactsinsubfolders tests/
```

Alternatively, `embed_screenshots=True` at library import stores the
screenshots inside the log. Result records work with pabot: each comparison
carries its own.

## Creating and updating references

Run with `--variable REFERENCE_RUN:True` to save every candidate as its
reference and pass. The variable follows Robot Framework's truth rules, so
`REFERENCE_RUN:False` turns it off. Commit the new references after reviewing
them — the [review dashboard](/docs/review/dashboard) shows each.

For web baselines, `--variable DOCTEST_ON_MISSING_BASELINE:fail` makes a
missing baseline fail instead of being created, so a mistyped name cannot
pass in CI.

## Keep results reviewable

`--variable DOCTEST_RESULT_JSON:True` switches on the result records of every
DocTest library: one JSON file per comparison in
`{OUTPUT_DIR}/doctest_results/`, with status, score, regions, masks and the
rendered pages. Keep the output folder as a build artifact, and gate the job
on review:

```yaml [ci.yml]
- run: robot --variable DOCTEST_RESULT_JSON:True --outputdir results tests/
- run: doctest-dashboard ingest results/output.xml
- run: doctest-dashboard gate latest
```

The gate exits with 0 when every failed comparison of the run has been
reviewed, 1 when some have not, and 2 for an unknown run. See
[review dashboard](/docs/review/dashboard).
