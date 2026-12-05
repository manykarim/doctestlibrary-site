---
title: Components
description: Content components in each variant.
---

::page-hero{title="Visual and content testing for Robot Framework" eyebrow="Page hero"}
DocTest compares images, PDFs, print jobs and web pages and reports what changed.

:::btn-row
:btn{to="/docs" primary}[Read the guides]
:btn{to="/keywords"}[Keyword reference]
:::
::

::card-grid
:::card{title="Masks" to="/docs/concepts/masks"}
Ignore dates and IDs that change on every run.
:::

:::card{title="A card without a link"}
Cards can also stand alone.
:::
::

::doc-note
A note adds context the reader may need.
::

::doc-note{type="tip"}
A tip shows a better way to do something.
::

::doc-note{type="warning"}
A warning names a change or risk that breaks something.
::

::doc-note{type="limit"}
A known limit states what a feature cannot do.
::

Version marker: :since{v="0.37.0"}

| Argument | Default | Meaning |
|---|---|---|
| `threshold` | `0.0` | Largest difference score (1 − SSIM) a page may have and pass |
| `move_tolerance` | `None` | Largest movement in pixels accepted as moved, not changed |
