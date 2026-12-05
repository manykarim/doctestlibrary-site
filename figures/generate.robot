*** Settings ***
Documentation       Runs every figure definition of figures.yaml with DocTest.
...                 One test per figure, tagged figure:<id>. Use
...                 `python figures/regenerate.py` rather than running this
...                 suite directly; it also builds the images and manifest.
Library             DocTest.VisualTest    result_json=true
Library             DocTest.PdfTest    result_json=true
Library             DocTest.PrintJobTests
Library             FigureRunner.py
Suite Teardown      Write Figure Runs
Test Template       Run Figure


*** Variables ***
${INPUTS}       ${CURDIR}/inputs
${DOCTEST_RESULT_JSON}      True


*** Test Cases ***    FIGURE
Label date            label-date
Label date masked     label-date-masked
Badge moved           badge-moved
Status color          status-color
Invoice date and ID   invoice-date-id
Invoice content       invoice-content
Invoice print text    invoice-print-text
