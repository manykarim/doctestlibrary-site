"""Turn the result sidecars of a figure run into site images and a manifest.

Reads <results>/figures.json (written by FigureRunner), the sidecars it
names, and run.json; writes public/figures/<id>/*.webp (lossless, original
pixel size) and figures/manifest.json. The region outlines are not burned
into the images: the site draws them from the manifest, so readers can switch
them off and they follow the theme.

    python figures/build.py [results dir]   (default: figures/.work/doctest_results)
"""

import hashlib
import json
import re
import sys
from datetime import date
from pathlib import Path

import yaml
from PIL import Image

HERE = Path(__file__).resolve().parent
SITE = HERE.parent
PUBLIC = SITE / "public" / "figures"
MANIFEST = HERE / "manifest.json"


def sha256(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def input_files(args):
    """Input files named in a figure's arguments, relative to figures/."""
    files = []
    for arg in args:
        value = arg.split("=", 1)[1] if re.match(r"^\w+=", arg) else arg
        if value.startswith("${INPUTS}/"):
            files.append("inputs/" + value[len("${INPUTS}/"):])
    return files


def save_webp(source, target):
    """Lossless WebP copy of a PNG rendering; returns its manifest entry."""
    target.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(source) as img:
        img.save(target, "WEBP", lossless=True, quality=100, method=6)
        width, height = img.size
    return {
        "file": target.relative_to(SITE / "public").as_posix(),
        "width": width,
        "height": height,
        "sha256": sha256(target),
    }


def pdf_text_changes(data):
    """PdfTest text facet data → before/after pairs."""
    changes = []
    for change in (data.get("values_changed") or {}).values():
        changes.append({"before": change.get("old_value", ""), "after": change.get("new_value", "")})
    for value in (data.get("iterable_item_removed") or {}).values():
        changes.append({"before": value, "after": ""})
    for value in (data.get("iterable_item_added") or {}).values():
        changes.append({"before": "", "after": value})
    return changes


def diff_line_changes(lines):
    """'page N: - old' / 'page N: + new' lines → before/after pairs, in order."""
    changes, pending = [], None
    for line in lines:
        m = re.match(r"^(?:page \d+: )?([-+]) (.*)$", line)
        if not m:
            continue
        sign, text = m.groups()
        if sign == "-":
            if pending is not None:
                changes.append({"before": pending, "after": ""})
            pending = text
        else:
            changes.append({"before": pending or "", "after": text})
            pending = None
    if pending is not None:
        changes.append({"before": pending, "after": ""})
    return changes


def findings(facets):
    out = []
    for facet in facets:
        data = facet.get("data") or {}
        if "differences" in data:
            changes = diff_line_changes(data["differences"])
        else:
            changes = pdf_text_changes(data)
        out.append({"facet": facet.get("facet"), "description": facet.get("description"), "changes": changes})
    return out


def build_figure(definition, run, sidecar, results):
    figure_id = definition["id"]
    page_no = definition.get("page", 1)
    entry = {
        "id": figure_id,
        "kind": definition["kind"],
        "keyword": definition["keyword"],
        "args": [a.replace("${INPUTS}/", "inputs/") for a in definition["args"]],
        "page": page_no,
        "verdict": run["verdict"],
        "caption": definition["caption"],
        "alt": " ".join(definition["alt"].split()),
        "inputs": [{"file": f, "sha256": sha256(HERE / f)} for f in input_files(definition["args"])],
    }
    if definition["kind"] == "findings":
        entry["findings"] = findings(sidecar.get("facets", []))
        if not entry["findings"]:
            raise SystemExit(f"{figure_id}: the sidecar has no findings")
        return entry

    pages = [p for p in sidecar.get("pages", []) if p.get("page") == page_no]
    if not pages:
        raise SystemExit(f"{figure_id}: the sidecar has no page {page_no}")
    page = pages[0]
    images = page.get("images", {})
    out = PUBLIC / figure_id
    entry["images"] = {
        view: save_webp(results.parent / images[view], out / f"{view}.webp")
        for view in ("reference", "candidate")
    }
    entry["score"] = page.get("score")
    entry["notes"] = page.get("notes", []) + sidecar.get("notes", [])
    entry["regions"] = page.get("diff_regions", []) if definition["kind"] == "visual-fail" else []
    if definition["kind"] == "visual-fail" and not entry["regions"]:
        raise SystemExit(f"{figure_id}: a failing figure needs detected regions")
    return entry


def main(results=HERE / ".work" / "doctest_results"):
    results = Path(results)
    definitions = yaml.safe_load((HERE / "figures.yaml").read_text(encoding="utf-8"))
    runs = json.loads((results / "figures.json").read_text(encoding="utf-8"))
    run_info = json.loads((results / "run.json").read_text(encoding="utf-8"))
    versions = {
        "doctest": run_info.get("doctest_version"),
        "robotframework": run_info.get("robotframework_version"),
        "python": run_info.get("python_version"),
        "tesseract": run_info.get("tesseract_version"),
        **runs.get("tools", {}),
    }
    figures = []
    for definition in definitions:
        run = runs["figures"].get(definition["id"])
        if not run:
            raise SystemExit(f"{definition['id']}: no run recorded; regenerate all figures")
        sidecar = json.loads((results / run["sidecar"]).read_text(encoding="utf-8"))
        figures.append(build_figure(definition, run, sidecar, results))
    manifest = {"generated": date.today().isoformat(), "versions": versions, "figures": figures}
    MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
    print(f"{len(figures)} figures, DocTest {versions['doctest']} -> {MANIFEST.relative_to(SITE)}")


if __name__ == "__main__":
    main(*sys.argv[1:2])
