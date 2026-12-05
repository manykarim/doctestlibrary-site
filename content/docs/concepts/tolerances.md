---
title: Tolerances
description: Accept differences you decide are harmless in a DocTest comparison — movement, rendering noise, small scores, color — and know what each tolerance can let through.
section: concepts
order: 2
verified: 0.37.0
---

DocTest is a Robot Framework library that compares a reference with a
candidate. By default `Compare Images` fails on any difference. A
**tolerance** accepts a kind of difference you decide is harmless. Each one
also lets something through, so pick the narrowest that fits and keep the
rest of the comparison strict.

## Which tolerance to use

| The difference is… | Use | It also accepts |
|---|---|---|
| Content that changes on every run: a date, an ID | A [mask](/docs/concepts/masks) | Anything inside the masked area |
| An element moved by a few pixels | `move_tolerance=N` | Only content that moved by at most N px |
| The same text, rendered differently | `check_text_content=${True}` | Any visual change of a region whose text is equal |
| Anti-aliasing noise across systems or browsers | `ignore_antialiasing=${True}`, `max_diff_pixels`, `max_diff_ratio` | Small real changes, such as one changed character |
| Small differences anywhere on the page | `threshold=` | Any change below the score; also raises `color_threshold` |
| A color change you expect | `color_threshold=` or `check_color=${False}` | Color changes up to that share, or all of them |

We recommend masks for content that is meant to change and strict
comparison for everything else. Values that matter — prices, amounts, IDs
that must be right — should never sit under a pixel budget or
`ignore_antialiasing`.

## Movement

With `move_tolerance=N`, a page that differs passes only when every changed
region is content that moved by at most N pixels:

::comparison-figure{id="badge-moved"}
::

- Each group of changed pixels must be found in the other image within N
  pixels, and the content at that offset must reproduce it. A changed digit,
  an added dot, a recolored element or a thicker line is never accepted as
  movement, even when a similar shape lies a few pixels away.
- Distances are compared to the nearest whole pixel: a move of (4, 4) is
  5.66 px and fails with `move_tolerance=5`.
- PDFs with a text layer use text positions (`movement_detection=text`, the
  default for them).

::doc-note{type="limit"}
An object that moves over a textured background, over static content, or
away from static content closer than the move distance cannot be explained by
one shift, and the page fails. Mask such areas instead.
::

## Rendering noise

`ignore_antialiasing=${True}` ignores differing pixels that lie on a rendering
edge in both images. `max_diff_pixels` and `max_diff_ratio` accept up to that
many (or that share of) changed pixels; a pixel counts when its grey value
changes by more than `pixel_intensity_threshold` (default 20).

::doc-note{type="limit"}
These options cannot tell font-rendering noise from a changed character. A
changed digit is about 70 pixels and lies on glyph edges in both images, so
`19.99` changing to `19.98` can pass. Use them for cross-browser or
cross-system checks, not for pages whose values matter.
::

## The difference score

`threshold` accepts a page whose difference score (1 − SSIM) is at most that
value. It applies to the whole page, so a larger threshold also accepts a
change that is small but important. It also raises the color tolerance:
`color_threshold` defaults to `threshold`.

## Color

The comparison works in grayscale, so DocTest checks color separately: a
red replaced by a green of the same brightness fails, also when a pixel
budget, `ignore_antialiasing` or `move_tolerance` accepted the grayscale
differences. :since{v="0.37.0"}

::comparison-figure{id="status-color"}
::

`color_threshold` (0 to 1) is the share of a page whose color may change;
`check_color=${False}` turns the check off for one call, and
`check_color=${False}` when importing the library turns it off for a suite.

::doc-note{type="limit"}
Colored lines 1–2 px thin are below the color check's resolution. The check
is skipped with watermark handling and when `check_text_content` accepted the
page.
::

## In a test

::example-file{path="concepts/tolerances.robot"}
::
