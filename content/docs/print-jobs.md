---
title: Print jobs
description: Compare and check PCL and PostScript print jobs with DocTest.PrintJobTests — print settings, text, fonts, ink coverage — and convert them to PDF.
section: print-jobs
order: 1
verified: 0.37.0
---

DocTest is a Robot Framework library for visual and content testing.
`DocTest.PrintJobTests` works with **print jobs**: PCL 5, PCL XL (PCL 6) and
PostScript files, as a printer receives them, with or without PJL. Use it to
check that a changed driver, template or print server still sends the same
job: the same paper, trays and duplex settings, the same text, the same ink.

Rendering a job needs Ghostscript for PostScript and GhostPCL for PCL; see
[getting started](/docs/getting-started).

## What you can check

| Keyword | Checks |
|---|---|
| `Compare Print Job Tickets` | The normalized print settings of two jobs, page by page |
| `Print Job Ticket Should Contain` | Expected settings of one job, without a reference |
| `Compare Print Jobs` | Job properties by language: page count, PJL, PCL commands, DSC comments |
| `Compare Print Job Text` | The text of two jobs, page by page |
| `Print Job Should Contain Text` | Expected strings in one job |
| `Compare Print Job Ink Coverage` | Cyan, magenta, yellow and black coverage per page |
| `Print Job Should Be Monochrome` | That a job, or one page, prints without color |
| `Get Print Job Fonts` | The fonts a job uses and whether they render faithfully |
| `Convert Print Job To Pdf` | Renders a job to PDF and returns its path |

To compare how the pages look, use `Compare Images` with the two jobs; it
renders them first. PCL jobs that set no page size are rendered on A4; pass
`printing_papersize=letter` for Letter.

## Examples

::example-file{path="print-jobs/print-jobs.robot"}
::

## Print settings

`Get Print Job Ticket` returns the settings every page prints with: PJL
defaults, overridden by the job's own commands, carried from page to page.
Values are normalized, so jobs in different printer languages compare:

| Setting | Values |
|---|---|
| `paper_size` | `A4`, `A3`, `A5`, `Letter`, `Legal`, `Executive`, `Ledger`, … or `<w>x<h>mm` |
| `orientation` | `portrait`, `landscape`, `reverse_portrait`, `reverse_landscape` |
| `duplex` | `simplex`, `long_edge`, `short_edge` |
| `copies` | Number of copies |
| `input_tray`, `output_bin`, `media_type` | Generic names where the language defines them (`auto`, `manual`, `envelope`, `plain`, …), otherwise the raw value with its language, such as `pcl5:4` or `ps:Tray2` |

A setting the job leaves to the printer is `unspecified`, and it counts as
different from any concrete value. A `mapping` (dictionary or JSON file)
gives printer-specific trays, bins and media your own names, so a PCL job and
its PostScript replacement can be compared. A failing comparison lists every
difference, such as `page 3: input_tray pcl5:4 → auto`.

`Compare Print Jobs` ignores values that change on every run of the same
job — the DSC comments `CreationDate`, `Title`, `For`, `Routing`,
`Invocation` and the PJL values for names, users, hosts, dates and times. Use
`ignore_properties` to ignore more.

## Text

`Get Print Job Text` returns the text of a job page by page, in reading
order. Drivers often download fonts whose character codes are not real
characters, so each page is read with the first method that can decode it:

| Method | Used for |
|---|---|
| `direct` | Fonts whose codes are real characters |
| `font_match` | PCL XL TrueType fonts, identified by their character widths against installed fonts and `font_dirs` |
| `glyph_vote` | Other downloaded fonts; each glyph shape is mapped to a character by OCR majority vote |
| `ocr` | Pages without a usable text layer, such as raster output |

Two jobs from the same driver compare exactly, because glyphs with the same
shape decode to the same character in both. Between different drivers or
languages, results depend on the decoding; a failing comparison reports each
page's method and confidence, and `similarity` accepts near matches.
`ignore_patterns` drops lines that change on every run.

### Other languages

OCR reads English unless you pass `ocr_language` with Tesseract language
codes, joined by `+` for several: `ocr_language=deu`, `ocr_language=deu+eng`,
`ocr_language=chi_sim`. :since{v="0.37.0"}

- A missing language model is downloaded once from a pinned commit of
  `tessdata_fast` and verified against checksums shipped with DocTest. The
  cache is `%LOCALAPPDATA%\DocTest\tessdata` on Windows and
  `~/.cache/doctest/tessdata` elsewhere; `DOCTEST_TESSDATA_DIR` sets another
  folder.
- `DOCTEST_OCR_DOWNLOAD=0` forbids downloads, for example in offline CI. Then
  install the models yourself; a missing model fails the keyword with its
  name.
- Hebrew and Arabic lines are returned in logical order; no spaces are
  inserted between Chinese or Japanese characters.

::doc-note{type="limit"}
OCR with the English model drops accents, and pages in scripts that glyph
voting cannot decode (Chinese, Japanese, Hebrew, Arabic, Indic, Thai) are
read by whole-page OCR.
::

## Fonts

`Get Print Job Fonts` lists each font with a `status`. Three need action:

- `substituted`: a PostScript job names a font it does not include and
  Ghostscript cannot find it, so the text renders in a substitute. Pass the
  font's folder as `font_dirs`.
- `unidentified`: a PCL XL driver downloaded a TrueType font that no installed
  font matches, so its text is read with OCR. Install the font, or pass its
  folder as `font_dirs`.
- `missing`: a PCL XL job selects a printer font GhostPCL does not have;
  rendering fails with the font's name.

## Ink and color

`Compare Print Job Ink Coverage` compares the share of each ink per page,
with a `tolerance`. `Print Job Should Be Monochrome` fails when a page uses
color.

::doc-note{type="limit"}
A job that builds black from all four inks counts as color. PDFs converted
to PostScript by Ghostscript often do this, so check monochrome on the job
your system produces, not on a conversion.
::

## In the review dashboard

With `DOCTEST_RESULT_JSON` on, the comparison keywords write a result record
per comparison, with the findings grouped by page, for the
[review dashboard](/docs/review/dashboard):

::comparison-figure{id="invoice-print-text"}
::
