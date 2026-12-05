"""Robot Framework library that runs one figure definition from figures.yaml.

`Run Figure` calls the figure's DocTest keyword with result sidecars on,
checks the verdict against the definition, and records which sidecar the
call wrote, so build.py can turn it into images and a manifest entry.
"""

import json
import shutil
import subprocess
from pathlib import Path

import yaml
from robot.api import logger
from robot.libraries.BuiltIn import BuiltIn

HERE = Path(__file__).resolve().parent
RUN_MAP = "figures.json"


def _tool_version(names, flag, prefix=""):
    """First output line of `<tool> <flag>`, without `prefix`; None if not installed."""
    for name in names:
        path = shutil.which(name)
        if path:
            out = subprocess.run([path, flag], capture_output=True, text=True, check=False)
            lines = (out.stdout or out.stderr).strip().splitlines()
            return lines[0].removeprefix(prefix).strip() if lines else None
    return None


class FigureRunner:
    ROBOT_LIBRARY_SCOPE = "SUITE"

    def __init__(self):
        definitions = yaml.safe_load((HERE / "figures.yaml").read_text(encoding="utf-8"))
        self.figures = {f["id"]: f for f in definitions}
        self.runs = {}

    @property
    def _results(self):
        return Path(BuiltIn().get_variable_value("${OUTPUT_DIR}")) / "doctest_results"

    def _sidecars(self):
        return {p.name for p in self._results.glob("*.json")} - {"run.json"}

    def run_figure(self, figure_id):
        """Runs the figure `figure_id` and checks its verdict."""
        figure = self.figures[figure_id]
        builtin = BuiltIn()
        builtin.set_tags(f"figure:{figure_id}")
        # Forward slashes: run_keyword resolves the arguments again, and would
        # read a Windows path's backslashes as escapes.
        args = [builtin.replace_variables(a).replace("\\", "/") for a in figure["args"]]
        before = self._sidecars() if self._results.exists() else set()
        status, message = builtin.run_keyword_and_ignore_error(figure["keyword"], *args)
        verdict = "pass" if status == "PASS" else "fail"
        new = sorted(self._sidecars() - before)
        if len(new) != 1:
            raise AssertionError(f"{figure_id}: expected one result sidecar, found {len(new)} ({message})")
        if verdict != figure["expect"]:
            raise AssertionError(f"{figure_id}: expected {figure['expect']}, got {verdict}: {message}")
        logger.info(f"{figure_id}: {verdict} as expected; sidecar {new[0]}")
        self.runs[figure_id] = {"sidecar": new[0], "verdict": verdict, "message": message if verdict == "fail" else ""}

    def write_figure_runs(self):
        """Writes the figure → sidecar map and the tool versions next to the sidecars."""
        data = {
            "figures": self.runs,
            "tools": {
                "ghostscript": _tool_version(("gs", "gswin64c", "gswin32c"), "--version"),
                "ghostpcl": _tool_version(("pcl6", "gpcl6win64", "gpcl6"), "-h", "Version:"),
            },
        }
        (self._results / RUN_MAP).write_text(json.dumps(data, indent=2), encoding="utf-8")
