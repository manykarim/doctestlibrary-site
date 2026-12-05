---
title: Masks
description: Exclude dates, IDs and other changing content from a DocTest comparison with masks.
section: concepts
order: 3
---

# Masks

DocTest is a Robot Framework library for visual and content testing. A mask
tells it which parts of a page to ignore.

```robot
*** Settings ***
Library    DocTest.VisualTest

*** Test Cases ***
Ignore the date
    Compare Images    reference.png    candidate.png    mask=top:10
```
