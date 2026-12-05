---
title: Masks
description: Exclude dates, IDs and other content that changes on every run from a DocTest comparison, by area, coordinates or text pattern.
section: concepts
order: 3
verified: 0.37.0
---

DocTest is a Robot Framework library that compares a reference document or
image with a candidate. A **mask** tells it which parts to ignore, so a
comparison fails on real changes and not on a print date or an order number.
Masks work with `Compare Images` in `DocTest.VisualTest` and with the web
keywords in `DocTest.WebVisualTest`.

::comparison-figure{id="label-date-masked"}
::

## Ways to pass masks

Pass masks with the `mask` argument — as JSON text, a dictionary, a list, a
`top:10;bottom:10` shorthand, or the path of a `.json` file — or with
`placeholder_file` and a path to a JSON file. Both arguments can be combined;
then both sets of masks apply.

::example-file{path="concepts/masks.robot"}
::

A mask file holds a list of masks:

::example-file{path="concepts/label_date_mask.json"}
::

## Mask types

| Type | Masks | Fields |
|---|---|---|
| `area` | A band along one edge of the page | `location` (`top`, `bottom`, `left`, `right`), `percent` |
| `coordinates` | A rectangle | `x`, `y`, `width`, `height`, `unit` (`px` by default, `mm`, `cm`, `pt`) |
| `word_pattern` | Single words matching a regular expression | `pattern` |
| `pattern` | Words matching a regular expression; a pattern with spaces is searched within lines and masks exactly the words it matches | `pattern` |
| `line_pattern` | Whole text lines matching a regular expression (anchored: use `.*` to match anywhere) | `pattern` |

`mm`, `cm` and `pt` are converted with the rendering resolution, so a
coordinates mask in millimeters stays on target when you change `DPI`.
Patterns are case-sensitive; start them with `(?i)` to ignore case.

### Which page a mask applies to

Every mask can name a `page`: a number such as `1`, or `"all"`. Without
`page`, the mask applies to every page. :since{v="0.37.0"}

::doc-note{type="warning"}
Before 0.37.0, `page` limited only `area` masks. Since 0.37.0 a mask for page
2 no longer hides a change on page 1. Use `"page": "all"` or one mask per
page.
::

## Masks are checked before comparing

A misspelled or incomplete mask fails the keyword before anything is
compared, with a message that names the mask and the problem: :since{v="0.37.0"}

```text
Invalid mask #1 {"type": "area", "location": "botom", "percent": 10}: location must be one of bottom, left, right, top, got 'botom' (did you mean 'bottom'?)
```

The same applies to a missing or invalid mask file and to an invalid entry
in the `top:10` shorthand. `"type": "coordinate"` is accepted as
`coordinates`.

## Text patterns need text

Pattern masks find words in the text of the page. PDFs with a text layer
provide it directly; for images and scanned PDFs DocTest runs OCR, which
needs Tesseract.

::doc-note{type="limit"}
A pattern mask is located on the **reference** and covers the same area in
the candidate. When the candidate's text is wider — `2026-12-05` set in a
proportional font can be a few pixels wider than `2026-11-30` — the extra
pixels still differ. Use a coordinates mask for such fields, or a
monospaced font in the document.
::

::doc-note{type="limit"}
On images, OCR can read a label and its value as separate lines, so a
`line_pattern` such as `Ship date.*` matches only the label. Use
`word_pattern` or `pattern` for the value.
::

## Drawing masks on the page

The [mask editor](/docs/review/mask-editor) of the review dashboard draws
coordinates, area and pattern masks on a real page, previews what they
cover, and saves them in the JSON format above.
