*** Settings ***
Documentation    How a visual comparison passes and fails.
Library          DocTest.VisualTest

*** Variables ***
${INPUTS}    ${CURDIR}/../../figures/inputs

*** Test Cases ***
Identical images pass
    Compare Images    ${INPUTS}/label_reference.png    ${INPUTS}/label_reference.png

A changed date fails
    Run Keyword And Expect Error    The compared images are different.
    ...    Compare Images    ${INPUTS}/label_reference.png    ${INPUTS}/label_candidate.png

PDFs are rendered and compared page by page
    Run Keyword And Expect Error    The compared images are different.
    ...    Compare Images    ${INPUTS}/invoice.pdf    ${INPUTS}/invoice_diff_date_id.pdf    DPI=150
