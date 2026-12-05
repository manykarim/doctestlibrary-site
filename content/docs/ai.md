---
title: AI features
description: Optional DocTest features that use a language model you configure — extract text, check content, and let the model review a detected difference — and what each sends to the model.
section: ai
order: 1
verified: 0.37.0
---

DocTest is a Robot Framework library for visual and content testing, and it
works fully without AI. When you want more, you can connect a language model
you choose and use it for two things: reading documents (text, counts,
content checks, questions), and reviewing a difference a comparison found.
Nothing here is required by any other DocTest feature.

## Set up

Install the `ai` extra and configure a model with environment variables:

::terminal-block
---
bash: |
  $ python -m pip install "robotframework-doctestlibrary[ai]"
  $ export OPENAI_API_KEY=sk-...
  $ export DOCTEST_LLM_MODEL=gpt-5,gpt-4o
  $ export DOCTEST_LLM_VISION_MODEL=gpt-5-mini,gpt-4o-mini
powershell: |
  PS> python -m pip install "robotframework-doctestlibrary[ai]"
  PS> $env:OPENAI_API_KEY = "sk-..."
  PS> $env:DOCTEST_LLM_MODEL = "gpt-5,gpt-4o"
  PS> $env:DOCTEST_LLM_VISION_MODEL = "gpt-5-mini,gpt-4o-mini"
---
::

::doc-note{type="limit"}
DocTest also reads a `.env` file, but from the directory two levels above
its package — the repository root in a source checkout, `site-packages` in
an installed package — not from your working directory. Use environment
variables for an installed DocTest.
::

OpenAI-compatible endpoints are set with `DOCTEST_LLM_BASE_URL`. For Azure
OpenAI, set `DOCTEST_LLM_PROVIDER=azure` with `AZURE_OPENAI_ENDPOINT`,
`AZURE_OPENAI_API_KEY`, `AZURE_OPENAI_DEPLOYMENT` and
`AZURE_OPENAI_API_VERSION`. Without the extra or the configuration, the AI
options log a warning and the normal result stands.

## What is sent to the model

Every feature below sends data to the model you configured. Check that this
is allowed for your documents before you use it.

| Feature | Sends |
|---|---|
| `Get Text With LLM` | The pages rendered as PNG images, and by default the PDF's own text (`include_pdf_text`) |
| `Get Text From Area With LLM` | The selected area of the page as a PNG image |
| `Image Should Contain`, `Get Item Count From Image` | The pages rendered as PNG images, and your description |
| `Chat With Document` | The pages of every given document as PNG images, and your question |
| `Compare Images With Llm`, `llm=` on `Compare Images` and the web keywords | The file names, the score and regions of each differing page, a combined image and a difference image per differing page, and the comparison's notes |
| `Compare Pdf Documents With Llm`, `llm=` on `Compare Pdf Documents` | Both PDF files and a summary of the differences found |

Pages are rendered at the library's `dpi` (default 200).

## Read documents

`DocTest.Ai` has five keywords:

| Keyword | Does |
|---|---|
| `Get Text With LLM` | Returns the text of a document, optionally checked with an assertion |
| `Get Text From Area With LLM` | Returns the text of one area of a page |
| `Image Should Contain` | Fails unless the document shows the described content |
| `Get Item Count From Image` | Returns how many of the described items a page shows |
| `Chat With Document` | Answers a question about one or more documents |

```robot [ai.robot]
*** Settings ***
Library    DocTest.Ai

*** Test Cases ***
Read an invoice
    ${text}    Get Text With LLM    invoice.pdf    prompt=Return the text and table contents
    Should Contain    ${text}    INV-2025-001234

The label shows a barcode
    Image Should Contain    label.png    A barcode below the address

Count the pallets
    ${count}    Get Item Count From Image    warehouse.png    item_description=pallets
    Should Be True    ${count} >= 1
```

## Review a detected difference

`Compare Images With Llm` and `Compare Pdf Documents With Llm` compare as
usual and, when the comparison fails, ask the model whether the difference
matters. `llm=${True}` does the same on `Compare Images`,
`Compare Pdf Documents` and the web keywords.

- Without `llm_override`, the model's decision, reason and confidence are
  logged and recorded, and the comparison result stands.
- With `llm_override=${True}`, an approving decision makes the comparison
  pass. The failure stays recorded for review.

`llm_prompt` (or `llm_visual_prompt` and `llm_pdf_prompt`) adds your own
criteria to the instructions the model receives.

```robot [review.robot]
*** Settings ***
Library    DocTest.VisualTest

*** Test Cases ***
Let the model judge a layout change
    Compare Images With Llm    reference.pdf    candidate.pdf    llm_override=${True}
    ...    llm_prompt=Accept changes in the footer only.
```

::doc-note{type="warning"}
With `llm_override`, a model decides whether a test passes. Models can be
wrong, and their answers can change between runs. Keep the override for
differences you would also accept by hand, and review the recorded
decisions in the [review dashboard](/docs/review/dashboard).
::
