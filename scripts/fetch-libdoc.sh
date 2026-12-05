#!/usr/bin/env bash
# Produces the Libdoc JSON of the six DocTest libraries for one released
# version, from the package on PyPI, into content/libdoc/.
#
#   scripts/fetch-libdoc.sh <version> [--latest]
#
# --latest also points content/libdoc/LATEST at this version.
#
# The package is installed into a throwaway virtual environment with the
# `ai` extra (DocTest.Ai needs it to import). The documented version comes
# from the installed package, not from Libdoc, and keyword source paths are
# made relative to the package root (scripts/libdoc_normalize.py).
set -euo pipefail

VERSION="${1:?usage: fetch-libdoc.sh <version> [--latest]}"
LATEST="${2:-}"
LIBRARIES=(VisualTest WebVisualTest PdfTest PrintJobTests Ai CapabilityCheck)
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/content/libdoc"
PY="${PYTHON:-python3}"
command -v "$PY" >/dev/null || PY=python

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

"$PY" -m venv "$WORK/venv"
VPY="$WORK/venv/bin/python"
[ -x "$VPY" ] || VPY="$WORK/venv/Scripts/python.exe"

"$VPY" -m pip install --quiet --disable-pip-version-check "robotframework-doctestlibrary[ai]==$VERSION"
INSTALLED="$("$VPY" -c 'import importlib.metadata as m; print(m.version("robotframework-doctestlibrary"))')"
if [ "$INSTALLED" != "$VERSION" ]; then
  echo "::error::installed robotframework-doctestlibrary $INSTALLED, expected $VERSION" >&2
  exit 1
fi

mkdir -p "$OUT"
for LIB in "${LIBRARIES[@]}"; do
  RAW="$WORK/$LIB.json"
  "$VPY" -m robot.libdoc --format JSON --specdocformat HTML --version "$VERSION" "DocTest.$LIB" "$RAW" >/dev/null
  "$VPY" "$ROOT/scripts/libdoc_normalize.py" "$RAW" "$OUT/$LIB-$VERSION.json"
  echo "$LIB-$VERSION.json"
done

if [ "$LATEST" = "--latest" ]; then
  printf '%s\n' "$VERSION" > "$OUT/LATEST"
  echo "LATEST -> $VERSION"
fi
