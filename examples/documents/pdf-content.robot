*** Settings ***
Documentation    Comparing and checking the content of PDF files.
Library          DocTest.PdfTest

*** Variables ***
${INPUTS}    ${CURDIR}/../../figures/inputs

*** Test Cases ***
A PDF contains the expected text
    @{expected}    Create List    INVOICE    INV-2025-001234    Ocean Freight - 40ft Container
    PDF Should Contain Strings    ${expected}    ${INPUTS}/invoice.pdf

A PDF does not contain a draft marker
    PDF Should Not Contain Strings    DRAFT    ${INPUTS}/invoice.pdf

Text differences fail the comparison
    Run Keyword And Expect Error    The compared PDF Document Data is different.
    ...    Compare Pdf Documents    ${INPUTS}/invoice.pdf    ${INPUTS}/invoice_diff_date_id.pdf    compare=text

Ignore lines that change on every run
    @{changing}    Create List    INV-2025-\\d+    JOB-2025-\\d+    [A-Z][a-z]+ \\d{1,2}, 2025
    Compare Pdf Documents    ${INPUTS}/invoice.pdf    ${INPUTS}/invoice_diff_date_id.pdf
    ...    compare=text    text_mask_patterns=${changing}

Compare everything
    Compare Pdf Documents    ${INPUTS}/invoice.pdf    ${INPUTS}/invoice.pdf
