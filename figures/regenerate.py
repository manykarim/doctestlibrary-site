"""Regenerate every figure: run the figure suite, then build images and manifest.

Needs DocTest and its system tools (Tesseract, Ghostscript, GhostPCL) on
PATH, and the packages in figures/requirements.txt:

    python -m venv figures/.venv
    figures/.venv/bin/python -m pip install -r figures/requirements.txt
    figures/.venv/bin/python figures/regenerate.py

The suite fails, and nothing is written, if a figure's verdict differs from
the one in figures.yaml.
"""

import shutil
import subprocess
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
WORK = HERE / ".work"


def main():
    shutil.rmtree(WORK, ignore_errors=True)
    result = subprocess.run(
        [sys.executable, "-m", "robot", "--outputdir", str(WORK), "--pythonpath", str(HERE),
         "--console", "verbose", str(HERE / "generate.robot")],
        check=False,
    )
    if result.returncode != 0:
        sys.exit("A figure run failed; see figures/.work/log.html. No figures were written.")
    shutil.rmtree(HERE.parent / "public" / "figures", ignore_errors=True)
    from build import main as build
    build(WORK / "doctest_results")


if __name__ == "__main__":
    sys.path.insert(0, str(HERE))
    main()
