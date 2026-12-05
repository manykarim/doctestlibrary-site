*** Settings ***
Library    DocTest.VisualTest

*** Test Cases ***
Labels match apart from the ship date
    Compare Images    label_reference.png    label_candidate.png
    ...    mask={"type": "coordinates", "unit": "px", "x": 180, "y": 142, "width": 260, "height": 40}
