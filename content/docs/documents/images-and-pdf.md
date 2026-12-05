---
title: Images and PDFs
description: Compare images, PDFs, PostScript and PCL files visually with DocTest, page by page, and find a template image inside a page.
section: documents
order: 1
verified: 0.37.0
---

DocTest is a Robot Framework library for visual and content testing.
`DocTest.VisualTest` compares documents the way a reader sees them: it
renders each page and compares the pixels with the reference. Use it when the
look of a document matters — a label, an invoice, a report layout. To compare
what a PDF contains (its text, fonts and structure) instead, see
[PDF content](/docs/documents/pdf-content).

## Supported files

| File | Rendered with | Needs |
|---|---|---|
| PNG, JPEG, BMP, TIFF and other images | Read as they are | — |
| PDF | MuPDF (PyMuPDF, installed with DocTest) | — |
| PostScript (`.ps`) | Ghostscript | Ghostscript on `PATH` |
| PCL (`.pcl`) | GhostPCL | GhostPCL on `PATH` |

Files can also be given as URLs. Compare files of the same type: the same
document rendered from PDF and from PostScript differs slightly, because the
renderers draw text and lines differently.

::comparison-figure{id="invoice-date-id"}
::

## Rendering resolution

Documents are rendered at 200 DPI. A higher resolution finds smaller
differences and takes longer; set it per call with `DPI`, or for a suite with
`dpi` when importing the library:

```robot
*** Settings ***
Library    DocTest.VisualTest    dpi=300
```

Mask coordinates in `mm`, `cm` or `pt` follow the resolution, so they stay on
target when you change it.

## Examples

::example-file{path="documents/images-and-pdf.robot"}
::

## Screenshots in the log

The log shows the regions that differ. To add the full reference and candidate
pages, import the library with `take_screenshots=${True}`; `show_diff=${True}`
adds a difference image, and `screenshot_format=png` switches from JPEG.
`embed_screenshots=${True}` stores them inside the log file instead of next to
it.

## Watermarks

A document with a watermark that changes position or content can be compared
by subtracting the watermark area. Store the watermark as a black-and-white
image or PDF in which the watermark area is solid black, and pass it with
`watermark_file` — a file, a folder of files, or a list. Passed at library
import, it applies to every comparison of the suite. The color check is
skipped when watermarks are handled.

## Finding an image inside a page

`Image Should Contain Template` checks that a smaller image — a logo, a stamp,
a signature — appears in a page, and returns where. The `template` method
compares pixels; the `orb` and `sift` methods find templates that are scaled
or rotated. Choose the method for a suite with `template_detection` at
library import, or per call with `detection`.

::doc-note{type="limit"}
`orb` and `sift` ignore `threshold`, and their result has no `confidence`
value.
::

## Large documents

Pages are rendered one at a time while comparing (`stream_documents=${True}`),
so a long document does not need all its pages in memory.
`document_page_cache_size` (default 2) sets how many rendered pages are kept.
