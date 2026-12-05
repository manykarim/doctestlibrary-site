---
title: PDF content
description: Compare the text, fonts, images, metadata and structure of PDF files with DocTest.PdfTest, and check the text a PDF contains.
section: documents
order: 2
verified: 0.37.0
---

DocTest is a Robot Framework library for visual and content testing.
`DocTest.PdfTest` compares PDF files by what they contain instead of how
their pages look. It reads the text layer directly, so it needs no OCR, and
it reports what differs as text.

## Check the text of one PDF

`PDF Should Contain Strings` and `PDF Should Not Contain Strings` check a
single PDF against a list of expected (or forbidden) strings. No reference
file is needed.

## Compare two PDFs

`Compare Pdf Documents` compares a reference and a candidate PDF. The
`compare` argument chooses what to compare; separate several with commas:

| Facet | Compares |
|---|---|
| `text` | The text lines of each page |
| `fonts` | The fonts used on each page |
| `images` | The images embedded in each page |
| `metadata` | Document metadata such as title and author |
| `signatures` | Digital signatures |
| `structure` | The layout: positions and sizes of text lines and blocks |
| `all` | All of the above (the default) |

An unknown facet, such as `compare=struture`, fails the keyword instead of
comparing nothing. :since{v="0.37.0"}

::comparison-figure{id="invoice-content"}
::

## Examples

::example-file{path="documents/pdf-content.robot"}
::

## Ignoring content that changes

`text_mask_patterns` takes one or more regular expressions; text lines that
match any of them are dropped from both PDFs before comparing. `mask` excludes
rectangles of a page (add `unit=pt` when the coordinates are in PDF points).

PDFs can contain characters that look the same as plain ones but compare
differently, such as a non-breaking space instead of a space or an en dash
instead of a hyphen. `character_replacements` normalizes them, per call or at
library import:

```robot
*** Settings ***
Library    DocTest.PdfTest    character_replacements={' ': ' ', '–': '-'}
```

`ignore_ligatures=${True}` treats ligatures such as `ﬁ` like their separate
letters.

## Comparing layout

`Compare Pdf Structure` compares the layout of text — positions and sizes of
lines and blocks — while tolerating font substitutions. When a font or size
change makes text flow onto other pages, `ignore_page_boundaries=${True}`
compares only the text and its order across all pages.
`check_geometry=${False}` skips positions and sizes, and
`check_block_count=${False}` skips the number of text blocks per page.

## Results

A failing comparison logs one summary warning and each difference as an
INFO message in the keyword's log, and fails with
`The compared PDF Document Data is different.` For a visual, page-by-page
comparison of the same PDFs, use `Compare Images` in
[DocTest.VisualTest](/docs/documents/images-and-pdf).
