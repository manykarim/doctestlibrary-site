---
title: CapabilityCheck
description: The DocTest.CapabilityCheck library reports which optional tools and packages DocTest can use on the current machine.
summary: Report which optional tools DocTest can use on this machine, such as Tesseract, Ghostscript and GhostPCL.
---

`DocTest.CapabilityCheck` has one keyword, `Check DocTest Environment`. It
reports which optional external programs and Python packages DocTest finds,
such as Tesseract for OCR, Ghostscript for PostScript rendering, and
GhostPCL for PCL files, and which features they enable.

Run it once after installing DocTest, or at the start of a CI job, to see
why a feature is not available before a test fails on it.
