*** Settings ***
Documentation    Visual comparison of documents, and finding an image in a page.
Library          DocTest.VisualTest

*** Variables ***
${INPUTS}    ${CURDIR}/../../figures/inputs

*** Test Cases ***
Compare two PDFs page by page
    Run Keyword And Expect Error    The compared images are different.
    ...    Compare Images    ${INPUTS}/invoice.pdf    ${INPUTS}/invoice_diff_date_id.pdf

Render at a lower resolution for speed
    Compare Images    ${INPUTS}/invoice.pdf    ${INPUTS}/invoice.pdf    DPI=100

Find a stamp in a page
    ${position}    Image Should Contain Template    ${INPUTS}/badge_reference.png    ${INPUTS}/paid_stamp.png
    Log    ${position}
