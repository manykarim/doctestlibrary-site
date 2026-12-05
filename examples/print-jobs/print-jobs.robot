*** Settings ***
Documentation    Comparing and checking PostScript print jobs.
Library          DocTest.PrintJobTests
Library          DocTest.VisualTest
Library          OperatingSystem

*** Variables ***
${INPUTS}    ${CURDIR}/../../figures/inputs

*** Test Cases ***
Print settings did not change
    Compare Print Job Tickets    ${INPUTS}/invoice.ps    ${INPUTS}/invoice_diff_date_id.ps

The invoice prints portrait on Letter
    Print Job Ticket Should Contain    ${INPUTS}/invoice.ps    paper_size=Letter    orientation=portrait

The job's properties match the reference
    Compare Print Jobs    ps    ${INPUTS}/invoice.ps    ${INPUTS}/invoice_diff_date_id.ps

The invoice shows the right number
    Print Job Should Contain Text    ${INPUTS}/invoice.ps    INV-2025-001234    Ocean Freight
    Get Print Job Text    ${INPUTS}/invoice.ps    1    contains    Horizon Manufacturing

Changed text fails the comparison
    Run Keyword And Expect Error    *
    ...    Compare Print Job Text    ${INPUTS}/invoice.ps    ${INPUTS}/invoice_diff_date_id.ps

Ignore lines that change on every run
    @{changing}    Create List    Invoice No: .*    Date: .*    .*Due Date: .*    .*Job ID: .*
    Compare Print Job Text    ${INPUTS}/invoice.ps    ${INPUTS}/invoice_diff_date_id.ps    ignore_patterns=${changing}

Ink coverage stays the same
    Compare Print Job Ink Coverage    ${INPUTS}/invoice.ps    ${INPUTS}/invoice.ps

The fonts are available to the renderer
    ${fonts}    Get Print Job Fonts    ${INPUTS}/invoice.ps
    FOR    ${font}    IN    @{fonts}
        Should Not Be Equal    ${font}[status]    substituted    ${font}[name]: ${font}[hint]
    END

Keep a PDF of the job
    ${pdf}    Convert Print Job To Pdf    ${INPUTS}/invoice.ps
    File Should Exist    ${pdf}

Compare two jobs visually
    Run Keyword And Expect Error    The compared images are different.
    ...    Compare Images    ${INPUTS}/invoice.ps    ${INPUTS}/invoice_diff_date_id.ps
