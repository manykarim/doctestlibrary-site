---
title: Plates
description: Code and terminal plates as content renders them.
---

```robot [compare.robot]
*** Settings ***
Library    DocTest.VisualTest

*** Variables ***
${REFERENCE}    reference.png

*** Test Cases ***
Compare two images
    Compare Images    ${REFERENCE}    candidate.png    threshold=0.01
```

```robot-repl
Compare Images    reference.png    candidate.png    move_tolerance=5
```

```python
from DocTest.VisualTest import VisualTest

VisualTest().compare_images("reference.png", "candidate.png")
```

::terminal-block
---
bash: |
  $ pip install robotframework-doctestlibrary
  Successfully installed robotframework-doctestlibrary
  $ robot compare.robot
powershell: |
  PS> pip install robotframework-doctestlibrary
  Successfully installed robotframework-doctestlibrary
  PS> robot compare.robot
---
::
