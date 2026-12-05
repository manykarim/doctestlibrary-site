---
title: Masks
description: Exclude dates, IDs and other content that changes on every run from a DocTest comparison, by area, coordinates or text pattern.
section: concepts
order: 3
---

DocTest is a Robot Framework library that compares a reference document or
image with a candidate. A **mask** tells it which parts to ignore, so a
comparison fails on real changes and not on a print date or an order number.

Masks work with `Compare Images` in `DocTest.VisualTest`, and with the web
comparison keywords in `DocTest.WebVisualTest`. This page is a draft; the full
guide covers every mask type with figures.

## Mask a band at the edge of the page

The shortest form masks a percentage of the page from one edge:

```robot [masks.robot]
*** Settings ***
Library    DocTest.VisualTest

*** Test Cases ***
Ignore the header and footer
    Compare Images    reference.pdf    candidate.pdf    mask=top:10;bottom:10
```

`top:10` ignores the top 10 % of every page. Allowed edges are `top`,
`bottom`, `left` and `right`.

## Mask types

| Type | Masks | Main fields |
|---|---|---|
| `area` | A band at one edge of the page | `location`, `percent` |
| `coordinates` | A rectangle | `x`, `y`, `width`, `height`, `unit` (`px`, `mm`, `cm`, `pt`) |
| `pattern` | Words matching a regular expression | `pattern` |
| `word_pattern` | Single words matching a regular expression | `pattern` |
| `line_pattern` | Whole text lines matching a regular expression | `pattern` |

Each mask can name a `page`: a number such as `1`, or `"all"`. Without
`page`, the mask applies to every page. :since{v="0.37.0"}

::doc-note{type="warning"}
Before 0.37.0, `page` limited only `area` masks. A mask for page 2 now no
longer hides a change on page 1. Use `"page": "all"` or one mask per page.
::

## Masks are checked before comparing

A misspelled or incomplete mask fails the keyword with a message that names
the mask and the problem:

```text
Invalid mask #1 {"type": "area", "location": "botom"}: location must be one of bottom, left, right, top (did you mean 'bottom'?)
```

::doc-note{type="limit"}
Text pattern masks need text. On images and on PDFs without a text layer,
DocTest runs OCR first, which needs Tesseract installed.
::

Install a pinned version with:

::terminal-block
---
bash: |
  $ pip install robotframework-doctestlibrary==%%doctest%%
powershell: |
  PS> pip install robotframework-doctestlibrary==%%doctest%%
---
::
