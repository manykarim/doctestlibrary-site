---
title: Mask editor
description: Draw, preview and test DocTest masks on a real page with the mask editor of doctest-dashboard, and save them as a mask file.
section: review
order: 2
verified: 0.37.0
---

DocTest is a Robot Framework library for visual and content testing; masks
tell it which parts of a page to ignore. The **mask editor** of the
[review dashboard](/docs/review/dashboard) lets you draw masks on the real
page, see what they cover, re-run a comparison with them, and save them in
the mask file format DocTest reads — nothing editor-specific.

![The mask editor with a coordinates mask over the changed digits of the ship date](/images/dashboard-mask-editor.png)

## Open it

- From a failed comparison: step to a detected region (`n` / `p`) and select
  **Add ignore mask**. The editor opens on that page with a coordinates mask
  over the region.
- From the **Mask Editor** link in the top bar: **Upload…** an image or PDF
  from your machine, or **Browse…** the folders the server may read.

## Edit

| Mask type | How |
|---|---|
| Coordinates | Drag on the page, move and resize with the handles, or type values. The unit selector converts between `px`, `mm`, `cm` and `pt` with the rendering resolution shown on the page. |
| Area | Choose the edge and the percentage; a band shows the covered area. |
| Pattern (`pattern`, `word_pattern`, `line_pattern`) | Type a regular expression; the matching text is highlighted on the page within half a second. |

The pattern preview uses DocTest's own text extraction — the PDF text layer,
or OCR at the comparison's resolution — so what it highlights is what the
comparison will mask. Without Tesseract in the dashboard's environment the
pattern preview is disabled.

**Import** takes masks as JSON or in the `top:10;bottom:5` shorthand.

## Test before saving

Opened from a comparison, **Recompare with these masks** runs the real
comparison again with the stored reference and candidate and your draft
masks, and shows whether it would pass. Nothing is saved by this.

## Save

**Save** writes the masks as JSON with a stable key order, so changes show
as clean diffs, and keeps the previous version as a `.bak` file. Pass the
file to `Compare Images` with `placeholder_file` or `mask`; see
[masks](/docs/concepts/masks) for every field.
