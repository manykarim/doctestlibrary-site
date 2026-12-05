---
title: PrintJobTests
description: Keywords of DocTest.PrintJobTests, which compares and inspects PCL and PostScript print jobs.
summary: Compare and inspect PCL and PostScript print jobs — settings, text, fonts, ink coverage — and convert them to PDF.
---

`DocTest.PrintJobTests` works with print jobs: PCL 5, PCL XL and PostScript
files, as a printer would receive them. It compares two jobs page by page —
their print settings ("job ticket"), text, ink coverage and other
properties — and checks a single job against expected values, for example
that it prints in monochrome or contains a given text.

It also lists the fonts a job uses and converts a job to PDF. Rendering and
conversion need Ghostscript, and GhostPCL for PCL files.
