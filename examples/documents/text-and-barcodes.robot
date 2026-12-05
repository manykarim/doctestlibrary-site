*** Settings ***
Documentation    Reading text and barcodes from documents and images.
Library          DocTest.VisualTest

*** Variables ***
${INPUTS}    ${CURDIR}/../../figures/inputs

*** Test Cases ***
Text of a PDF
    ${text}    Get Text From Document    ${INPUTS}/invoice.pdf
    Should Contain    ${text}    INV-2025-001234

Text of an image, with OCR
    Get Text    ${INPUTS}/label_reference.png    contains    Ship date 2026-11-30

Text of one area
    ${area}    Create Dictionary    x=${180}    y=${142}    width=${260}    height=${40}
    Get Text From Area    ${INPUTS}/label_reference.png    ${area}    contains    2026-11-30

A Data Matrix code
    ${codes}    Get Barcodes    ${INPUTS}/datamatrix.png
    Should Be Equal    ${codes[0]}[value]    DOCTEST-48213
