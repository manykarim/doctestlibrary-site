---
title: PdfTest
description: Keywords of DocTest.PdfTest, which compares the content and structure of PDF files and checks the text they contain.
summary: Compare PDF content — text, fonts, images, metadata, structure — and check the text a PDF contains.
---

`DocTest.PdfTest` compares PDF files by their content rather than by how the
pages look: text, fonts, images, metadata and page structure. Choose what to
compare with the `compare` argument of `Compare Pdf Documents`.
`Compare Pdf Structure` checks the layout while tolerating font substitutions.

`PDF Should Contain Strings` and `PDF Should Not Contain Strings` check the
text of a single PDF without a reference file.

For a visual, page-by-page comparison of PDFs, use `Compare Images` in
`DocTest.VisualTest`.
