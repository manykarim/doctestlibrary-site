---
title: DocTest
description: DocTest is a Robot Framework library that compares images, PDFs, print jobs and web pages with an approved reference and reports what changed.
---

::page-hero{title="Visual and content testing for Robot Framework"}
DocTest is a Robot Framework library that compares documents, images, print
jobs and web pages with an approved reference, and reports the regions,
text or settings that changed.

:::btn-row
:btn{to="#quick-start" primary}[Run a first comparison]
:btn{to="/docs/getting-started"}[Install DocTest]
:btn{to="/keywords"}[Keyword reference]
:::
::

## What DocTest checks

::card-grid
:::card{title="Images and PDFs" to="/docs/documents/images-and-pdf"}
Renders PDF, PostScript and PCL files and compares them page by page with
the reference. Masks exclude dates and IDs; tolerances accept harmless
movement.
:::

:::card{title="PDF content" to="/docs/documents/pdf-content"}
Compares the text, fonts, images, metadata and structure of PDF files, and
checks the text a single PDF contains.
:::

:::card{title="Print jobs" to="/docs/print-jobs"}
Compares PCL and PostScript jobs as a printer receives them: print
settings, text, fonts and ink coverage.
:::

:::card{title="Web apps" to="/docs/web"}
Captures pages and elements through Browser library or SeleniumLibrary and
compares them with named baselines.
:::

:::card{title="Review dashboard" to="/docs/review/dashboard"}
A local web app to review failed comparisons, accept new baselines and edit
masks on the real page.
:::

:::card{title="AI features (optional)" to="/docs/ai"}
With a language model you configure, read text from documents and let the
model review a detected difference. Everything else works without it.
:::
::

## Quick start

Three steps, with Python 3.11 or newer. This first comparison uses two PNG
images, so it needs no other tools; PDFs, print jobs and OCR need the
[system tools in the setup guide](/docs/getting-started).

### 1. Install DocTest

::terminal-block
---
bash: |
  $ python -m pip install robotframework-doctestlibrary
powershell: |
  PS> python -m pip install robotframework-doctestlibrary
---
::

### 2. Download two shipping labels

The two labels differ only in the ship date.

::terminal-block
---
bash: |
  $ curl -O https://manykarim.github.io/doctestlibrary-site/downloads/label_reference.png
  $ curl -O https://manykarim.github.io/doctestlibrary-site/downloads/label_candidate.png
powershell: |
  PS> Invoke-WebRequest https://manykarim.github.io/doctestlibrary-site/downloads/label_reference.png -OutFile label_reference.png
  PS> Invoke-WebRequest https://manykarim.github.io/doctestlibrary-site/downloads/label_candidate.png -OutFile label_candidate.png
---
::

### 3. Compare them, ignoring the date

Save this suite as `compare.robot` next to the images. The `mask` excludes the
ship date, the one part that is allowed to change:

::example-file{path="quickstart/compare.robot"}
::

::terminal-block
---
bash: |
  $ robot compare.robot
  Labels match apart from the ship date                          | PASS |
powershell: |
  PS> robot compare.robot
  Labels match apart from the ship date                          | PASS |
---
::

Remove the `mask` argument and run it again: the comparison fails, and the
log shows the two labels with the changed date outlined, like this:

::comparison-figure{id="label-date"}
::

## Next steps

- [Install DocTest](/docs/getting-started) with the tools for PDFs, print jobs and OCR.
- [How comparison works](/docs/concepts/how-comparison-works): what makes a comparison pass or fail.
- [Masks](/docs/concepts/masks) and [tolerances](/docs/concepts/tolerances): keep comparisons strict where it matters.
