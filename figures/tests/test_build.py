"""Tests for figures/build.py on fixture sidecars, one per figure kind."""

import json
import sys
from pathlib import Path

import pytest
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import build  # noqa: E402


def test_input_files_from_positional_and_named_arguments():
    args = ["${INPUTS}/a.png", "${INPUTS}/b.png", "placeholder_file=${INPUTS}/m.json", "move_tolerance=5"]
    assert build.input_files(args) == ["inputs/a.png", "inputs/b.png", "inputs/m.json"]


def test_pdf_text_changes_pairs_old_and_new_values():
    data = {
        "values_changed": {"root[1]": {"old_value": "INV-1", "new_value": "INV-2"}},
        "iterable_item_removed": {"root[2]": "Nov 14"},
        "iterable_item_added": {"root[3]": "Dec 12"},
    }
    assert build.pdf_text_changes(data) == [
        {"before": "INV-1", "after": "INV-2"},
        {"before": "Nov 14", "after": ""},
        {"before": "", "after": "Dec 12"},
    ]


def test_diff_line_changes_pairs_minus_and_plus_lines():
    lines = ["page 1: similarity 0.9", "page 1: - a", "page 1: + b", "page 1: - gone", "page 2: + new"]
    assert build.diff_line_changes(lines) == [
        {"before": "a", "after": "b"},
        {"before": "gone", "after": "new"},
    ]


def _png(path, size=(20, 10)):
    path.parent.mkdir(parents=True, exist_ok=True)
    Image.new("RGB", size, "white").save(path)


@pytest.fixture
def run(tmp_path, monkeypatch):
    """A fake figure run: inputs, sidecars, run.json and figures.json."""
    site = tmp_path / "site"
    here = site / "figures"
    results = here / ".work" / "doctest_results"
    for name in ("a.png", "b.png", "a.pdf", "b.pdf"):
        (here / "inputs").mkdir(parents=True, exist_ok=True)
        (here / "inputs" / name).write_bytes(name.encode())
    _png(results / "s1" / "page_1_reference.png")
    _png(results / "s1" / "page_1_candidate.png")
    sidecars = {
        "s1.json": {"status": "FAIL", "notes": [], "facets": [], "pages": [{
            "page": 1, "score": 0.01, "notes": [], "diff_regions": [{"x": 1, "y": 2, "width": 3, "height": 4}],
            "images": {"reference": "doctest_results/s1/page_1_reference.png",
                       "candidate": "doctest_results/s1/page_1_candidate.png"}}]},
        "s2.json": {"status": "PASS", "notes": [], "facets": [], "pages": [{
            "page": 1, "score": 0.0, "notes": ["moved"], "diff_regions": [],
            "images": {"reference": "doctest_results/s1/page_1_reference.png",
                       "candidate": "doctest_results/s1/page_1_candidate.png"}}]},
        "s3.json": {"status": "FAIL", "notes": [], "pages": [], "facets": [{
            "facet": "text", "description": "Page 1 text differs.",
            "data": {"values_changed": {"root[0]": {"old_value": "x", "new_value": "y"}}}}]},
    }
    for name, data in sidecars.items():
        (results / name).write_text(json.dumps(data))
    (results / "run.json").write_text(json.dumps({"doctest_version": "9.9.9", "robotframework_version": "7",
                                                  "python_version": "3", "tesseract_version": "5"}))
    (results / "figures.json").write_text(json.dumps({"tools": {"ghostscript": "10"}, "figures": {
        "f-fail": {"sidecar": "s1.json", "verdict": "fail"},
        "f-pass": {"sidecar": "s2.json", "verdict": "pass"},
        "f-findings": {"sidecar": "s3.json", "verdict": "fail"},
    }}))
    (here / "figures.yaml").write_text(
        "- {id: f-fail, kind: visual-fail, keyword: Compare Images, args: ['${INPUTS}/a.png', '${INPUTS}/b.png'], expect: fail, caption: c, alt: a}\n"
        "- {id: f-pass, kind: visual-pass, keyword: Compare Images, args: ['${INPUTS}/a.png', '${INPUTS}/b.png', 'move_tolerance=5'], expect: pass, caption: c, alt: a}\n"
        "- {id: f-findings, kind: findings, keyword: Compare Pdf Documents, args: ['${INPUTS}/a.pdf', '${INPUTS}/b.pdf'], expect: fail, caption: c, alt: a}\n"
    )
    monkeypatch.setattr(build, "HERE", here)
    monkeypatch.setattr(build, "SITE", site)
    monkeypatch.setattr(build, "PUBLIC", site / "public" / "figures")
    monkeypatch.setattr(build, "MANIFEST", here / "manifest.json")
    return here, results


def test_builds_images_and_manifest_for_each_kind(run):
    here, results = run
    build.main(results)
    manifest = json.loads((here / "manifest.json").read_text())
    assert manifest["versions"] == {"doctest": "9.9.9", "robotframework": "7", "python": "3", "tesseract": "5", "ghostscript": "10"}
    fail, passed, found = manifest["figures"]
    assert fail["regions"] == [{"x": 1, "y": 2, "width": 3, "height": 4}]
    assert fail["images"]["reference"]["file"] == "figures/f-fail/reference.webp"
    assert fail["images"]["reference"]["width"] == 20
    assert len(fail["images"]["candidate"]["sha256"]) == 64
    assert fail["inputs"][0] == {"file": "inputs/a.png", "sha256": build.sha256(here / "inputs" / "a.png")}
    assert passed["regions"] == [] and passed["notes"] == ["moved"]
    assert passed["args"][-1] == "move_tolerance=5"
    assert found["findings"] == [{"facet": "text", "description": "Page 1 text differs.", "changes": [{"before": "x", "after": "y"}]}]
    assert "images" not in found


def test_a_failing_figure_without_regions_is_rejected(run):
    here, results = run
    data = json.loads((results / "s1.json").read_text())
    data["pages"][0]["diff_regions"] = []
    (results / "s1.json").write_text(json.dumps(data))
    with pytest.raises(SystemExit, match="f-fail: a failing figure needs detected regions"):
        build.main(results)
