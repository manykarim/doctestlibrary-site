---
title: Getting started
description: Install DocTest, the Robot Framework library for visual and content testing, with the system tools for PDFs, print jobs, OCR and barcodes, and check what your machine supports.
section: start
order: 1
verified: 0.37.0
---

DocTest is a Robot Framework library that compares documents, images, print
jobs and web pages with a reference. This page installs it with the tools
each feature needs. For a first comparison without any tools, see the
[quick start](/#quick-start).

## Install the library

DocTest needs Python 3.11 or newer. It is tested on Linux and Windows with
Python 3.11 to 3.15.

::terminal-block
---
bash: |
  $ python -m pip install --upgrade robotframework-doctestlibrary
powershell: |
  PS> python -m pip install --upgrade robotframework-doctestlibrary
---
::

The base package contains `VisualTest`, `WebVisualTest`, `PdfTest`,
`PrintJobTests` and `CapabilityCheck`. Extras add optional parts:

| Extra | Adds |
|---|---|
| `[ai]` | The `Ai` library and model-assisted comparisons; see [AI features](/docs/ai) |
| `[dashboard]` | The [review dashboard](/docs/review/dashboard) |
| `[browser]` | Browser library, for [web apps](/docs/web) (run `rfbrowser init` afterwards) |
| `[selenium]` | SeleniumLibrary, for [web apps](/docs/web) |
| `[all]` | `ai` and `dashboard` |

For example: `python -m pip install "robotframework-doctestlibrary[dashboard]"`.

## Install the system tools you need

Images and PDFs need nothing else: PDFs are rendered with MuPDF, which is
installed with DocTest. The other features use programs that must be
installed on the system and found on `PATH`:

| Feature | Needs |
|---|---|
| Text of images and scanned PDFs (OCR), text pattern masks on images | Tesseract |
| PostScript files, print jobs in PostScript | Ghostscript |
| PCL files, print jobs in PCL | GhostPCL |
| Barcodes | ZBar (most formats), libdmtx (Data Matrix) |

### Linux (Debian, Ubuntu)

::terminal-block
---
bash: |
  $ sudo apt-get install tesseract-ocr ghostscript libzbar0 libdmtx0b
---
::

GhostPCL is not packaged; download it from the
[GhostPCL releases](https://ghostscript.com/releases/gpcldnld.html) and put
`pcl6` on `PATH`.

### Windows

Install from the projects' downloads and add each program's folder to
`PATH`:

- Tesseract: [Tesseract at UB Mannheim](https://github.com/UB-Mannheim/tesseract/wiki)
- Ghostscript: [Ghostscript releases](https://ghostscript.com/releases/gsdnld.html)
- GhostPCL: [GhostPCL releases](https://ghostscript.com/releases/gpcldnld.html)

The folders are, for example, `C:\Program Files\Tesseract-OCR` and
`C:\Program Files\gs\gs10.08.0\bin`. DocTest finds GhostPCL as `pcl6`,
`gpcl6win64`, `gpcl6win32` or `gpcl6`; keep `gpcl6win64.exe` in its
installation folder next to `gpcl6dll64.dll`, because a copy without the DLL
cannot start.

If importing the barcode support fails with an `ImportError` for `pylibdmtx`,
install the Visual C++ Redistributable for Visual Studio 2013.

### macOS

macOS is not part of DocTest's tests; the same tools are available from
Homebrew:

::terminal-block
---
bash: |
  $ brew install tesseract ghostscript zbar libdmtx
---
::

## Check your setup

`Check DocTest Environment` from `DocTest.CapabilityCheck` lists which tools
and packages DocTest finds and what each enables:

::example-file{path="start/check.robot"}
::

The report in the log looks like this:

```text
Available:
  [     OK] tesseract       - OCR text extraction
  [     OK] ghostscript     - PDF/PostScript rendering
  [     OK] ghostpcl        - PCL document rendering
  [     OK] pymupdf         - PDF rendering and text extraction
  [     OK] pyzbar          - Barcode detection and decoding

Missing:
  [MISSING] openai          - LLM-assisted image comparison
```

::doc-note
The report also lists ImageMagick. None of DocTest's keywords call it, so a
missing ImageMagick does not limit any feature.
::

Run it at the start of a CI job to see a missing tool in the log before a
test fails on it.

## Next steps

- [How comparison works](/docs/concepts/how-comparison-works)
- [Masks](/docs/concepts/masks) and [tolerances](/docs/concepts/tolerances)
- [CI](/docs/ci): Docker, parallel runs and reference runs
