*** Settings ***
Documentation       Visual tests of a web page with named baselines.
Library             Browser
Library             DocTest.WebVisualTest    baseline_directory=${OUTPUT_DIR}/baselines
Suite Setup         New Browser    chromium    headless=True
Test Setup          New Page    file://${CURDIR}/status.html
Suite Teardown      Close Browser


*** Test Cases ***
The first run creates the baseline
    Compare Page To Baseline    status-page    ignore_elements=id=clock

Later runs compare with it
    Compare Page To Baseline    status-page    ignore_elements=id=clock

One element can be compared on its own
    Compare Element To Baseline    css=.card    status-card    ignore_elements=id=clock

A missing baseline fails when creating is off
    Run Keyword And Expect Error    *
    ...    Compare Page To Baseline    not-created-yet    on_missing_baseline=fail
