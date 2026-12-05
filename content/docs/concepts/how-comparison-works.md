---
title: How comparison works
description: What DocTest does when it compares a reference with a candidate, and what makes a comparison pass or fail.
section: concepts
order: 1
verified: 0.37.0
---

DocTest is a Robot Framework library for visual and content testing. Its
central keyword, `Compare Images` in `DocTest.VisualTest`, compares a
**reference** — the approved result — with a **candidate**, the result your
test produced. This page explains the steps of that comparison and how to
read its result.

## The steps of a comparison

1. **Render.** Images are read as they are. PDF files are rendered with
   MuPDF; PostScript and PCL files with Ghostscript and GhostPCL. Documents
   are rendered at 200 DPI unless you set `DPI` on the keyword or `dpi` when
   importing the library.
2. **Check the pages.** Reference and candidate must have the same number of
   pages, and each page the same size. A document without any page fails;
   `resize_candidate=${True}` scales a candidate of a different size.
3. **Apply masks.** Areas excluded by [masks](/docs/concepts/masks) are
   painted over in both images.
4. **Compare in grayscale.** Each page is compared with the structural
   similarity index (SSIM). The page's **difference score** is 1 − SSIM: 0 for
   identical pages, higher the more they differ.
5. **Decide.** A page passes when its score is at most `threshold` (default
   `0.0`, so any difference fails), or when a
   [tolerance](/docs/concepts/tolerances) explains every difference.
6. **Check colors.** A grayscale comparison cannot see a color that changed
   at the same brightness, so a separate color check runs on every page that
   passed so far. :since{v="0.37.0"}

The keyword fails with `The compared images are different.` when any page
fails. The log shows the reference and candidate with the regions that
differ outlined.

::comparison-figure{id="label-date"}
::

## Passing and failing in a test

::example-file{path="concepts/comparison.robot"}
::

The third test compares two invoices as PDFs. Rendering finds every changed
field — invoice number, dates and job ID:

::comparison-figure{id="invoice-date-id"}
::

## Reference runs

A test usually starts without a reference. Run the suite with
`--variable REFERENCE_RUN:True`, or call `Set Reference Run`, and each
comparison saves the candidate as the new reference and passes. A missing
reference file is created the same way. The variable follows Robot
Framework's truth rules: `REFERENCE_RUN:False` turns it off.

::doc-note{type="warning"}
A reference run accepts whatever the candidate shows. Review the saved
references before committing them; the [review dashboard](/docs/review/dashboard)
shows each one.
::

## What the result tells you

| Result | Meaning |
|---|---|
| Pass | Every page's score is within `threshold`, or a tolerance explains every difference, and no color changed. |
| `The compared images are different.` | At least one page differs. The log shows which page and where. |
| Page count or size error | The documents do not have the same pages; nothing was compared. |
| `Invalid mask #N …` | A mask is wrong; nothing was compared. See [masks](/docs/concepts/masks). |

For tooling, `result_json=true` (or `--variable DOCTEST_RESULT_JSON:True`)
writes a JSON record of every comparison — status, score, regions, masks and
the rendered pages — next to the Robot Framework output. The
[review dashboard](/docs/review/dashboard) reads these records.
