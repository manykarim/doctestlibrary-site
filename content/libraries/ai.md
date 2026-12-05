---
title: Ai
description: Keywords of DocTest.Ai, the optional DocTest library that uses a configured language model to read and check documents.
summary: Optional. Use a configured language model to extract text, count items, check content and ask questions about a document.
---

`DocTest.Ai` is optional. It uses a language model you configure to read
documents and images: extract text, read one area, count items, check that a
document shows some expected content, or ask questions about it.

It needs the `ai` extra (`pip install "robotframework-doctestlibrary[ai]"`)
and a model configured through `DOCTEST_LLM_*` environment variables. Each
call sends the page images, and for some keywords the extracted text, to
that model. Every other DocTest feature works without it.

The comparison keywords `Compare Images With Llm` (VisualTest) and
`Compare Pdf Documents With Llm` (PdfTest) use the same configuration to let
the model review a detected difference.
