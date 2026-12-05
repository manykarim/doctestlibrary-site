*** Settings ***
Documentation    Tolerances accept differences you decide are harmless.
Library          DocTest.VisualTest

*** Variables ***
${INPUTS}    ${CURDIR}/../../figures/inputs

*** Test Cases ***
A small movement is accepted with move_tolerance
    Compare Images    ${INPUTS}/badge_reference.png    ${INPUTS}/badge_moved.png    move_tolerance=5

Without a tolerance the same movement fails
    Run Keyword And Expect Error    The compared images are different.
    ...    Compare Images    ${INPUTS}/badge_reference.png    ${INPUTS}/badge_moved.png

A color change of equal brightness fails
    Run Keyword And Expect Error    *
    ...    Compare Images    ${INPUTS}/status_red.png    ${INPUTS}/status_green.png

The color check can be switched off
    Compare Images    ${INPUTS}/status_red.png    ${INPUTS}/status_green.png    check_color=${False}

A threshold accepts a small difference score
    Compare Images    ${INPUTS}/label_reference.png    ${INPUTS}/label_candidate.png    threshold=0.01
