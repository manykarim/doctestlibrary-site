---
title: Text and barcodes
description: Read the text and barcodes of documents and images with DocTest, using the PDF text layer or OCR, and check them in Robot Framework.
section: documents
order: 3
verified: 0.37.0
---

DocTest is a Robot Framework library for visual and content testing. Besides
comparing, `DocTest.VisualTest` reads text and barcodes from documents and
images, so a test can check a value without a reference file.

## Reading text

| Keyword | Returns |
|---|---|
| `Get Text` | The text of a document or image |
| `Get Text From Document` | The same, for documents |
| `Get Text From Area` | The text inside one area, given in pixels (`x`, `y`, `width`, `height`) |

PDFs with a text layer provide their text directly. Images, scanned PDFs,
PostScript and PCL files are read with OCR, which needs Tesseract;
`force_ocr=${True}` uses OCR also for PDFs with a text layer.

The keywords take an assertion operator and an expected value, so reading and
checking is one step:

```robot-repl
Get Text    label.png    contains    SHIPPING LABEL
```

The operators are those of the `AssertionOperator` type, such as `==`, `!=`,
`contains`, `not contains`, `matches` and `validate`; see the
[keyword reference](/keywords/types/assertionoperator).

## Reading barcodes

`Get Barcodes` and `Get Barcodes From Document` return the barcodes found in
a document or image, as a list of dictionaries with the position and the
`value`. Data Matrix codes are read with libdmtx; other formats, such as QR
codes and EAN, with ZBar. Both libraries must be installed on the system.

## Examples

::example-file{path="documents/text-and-barcodes.robot"}
::

## OCR quality

OCR results depend on the resolution, the Tesseract version and its language
model. The shipping label in the examples reads `Ship date 2026-11-30` with
Tesseract 5.5 on Windows and `Ship date 2026-11-50` with the Tesseract package
of Ubuntu. Assert on OCR text with care: prefer a PDF's text layer where there
is one, and a `contains` check on distinctive words over an exact match.
The default engine runs Tesseract on the whole page. `ocr_engine=east` first
detects text regions with the EAST model and then reads each region
separately.

::doc-note{type="limit"}
EAST depends more on the language model than full-page OCR. Linux packages
and recent Windows installers ship the small `tessdata_fast` model, which can
misread text in busy images. For EAST, replace `eng.traineddata` with the one
from `tessdata_best`.
::

Characters that look alike but differ, such as a non-breaking space, can be
normalized before assertions with `Set Character Replacements`.
