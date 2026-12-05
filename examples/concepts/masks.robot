*** Settings ***
Documentation    Masks exclude content that changes on every run.
Library          DocTest.VisualTest

*** Variables ***
${INPUTS}    ${CURDIR}/../../figures/inputs

*** Test Cases ***
Coordinates mask inline
    Compare Images    ${INPUTS}/label_reference.png    ${INPUTS}/label_candidate.png
    ...    mask={"page": "all", "type": "coordinates", "unit": "px", "x": 180, "y": 142, "width": 260, "height": 40}

Mask file
    Compare Images    ${INPUTS}/label_reference.png    ${INPUTS}/label_candidate.png
    ...    placeholder_file=${CURDIR}/label_date_mask.json

Mask as a list of dictionaries
    ${date}    Create Dictionary    type=coordinates    unit=px    x=${180}    y=${142}    width=${260}    height=${40}
    ${masks}    Create List    ${date}
    Compare Images    ${INPUTS}/label_reference.png    ${INPUTS}/label_candidate.png    mask=${masks}

Text pattern mask
    Compare Images    ${INPUTS}/label_reference.png    ${INPUTS}/label_candidate.png
    ...    mask={"type": "word_pattern", "pattern": "2026-1[12]-[0-9]{2}"}

Edge band shorthand
    Compare Images    ${INPUTS}/invoice.pdf    ${INPUTS}/invoice.pdf    mask=top:10;bottom:10

A misspelled mask fails before comparing
    Run Keyword And Expect Error    *location must be one of bottom, left, right, top, got 'botom' (did you mean 'bottom'?)
    ...    Compare Images    ${INPUTS}/label_reference.png    ${INPUTS}/label_candidate.png
    ...    mask={"type": "area", "location": "botom", "percent": 10}
