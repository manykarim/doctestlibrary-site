---
title: WebVisualTest
description: Keywords of DocTest.WebVisualTest, which captures web pages and elements and compares them with named baselines.
summary: Capture pages and elements through Browser library or SeleniumLibrary and compare them with named baselines.
---

`DocTest.WebVisualTest` adds visual regression testing for web applications.
It captures the current page or one element through the web library your
suite already uses — Browser library or SeleniumLibrary — and compares the
capture with a baseline image stored under a name you choose.

A missing baseline is created from the capture, or fails the keyword with
`on_missing_baseline=fail`. A failed comparison is retried with a fresh
capture until `retry_timeout` expires, so pages that settle late still pass.

It includes every keyword of `DocTest.VisualTest`; those are documented once,
on the VisualTest pages, and listed below as shared.
