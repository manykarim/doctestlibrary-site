---
title: VisualTest
description: Keywords of DocTest.VisualTest, which compares images and documents page by page and reads their text and barcodes.
summary: Compare images, PDFs, PostScript and PCL files page by page; read text and barcodes; find a template in an image.
---

`DocTest.VisualTest` compares a reference with a candidate visually. Both can
be images or documents: PDF, PostScript and PCL files are rendered to images
first, at the resolution set by `dpi` (default 200). A comparison passes when
no difference is found, and fails with the regions that differ, highlighted
in the log.

Use it to check that a generated invoice, label or report still looks the
same as an approved one. Masks exclude content that changes on every run,
such as dates; tolerances accept differences you decide are harmless.

The same library reads text (with OCR where a document has no text layer)
and barcodes, and finds a template image inside a larger one.
