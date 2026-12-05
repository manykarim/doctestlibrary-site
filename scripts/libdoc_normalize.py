"""Make a Libdoc JSON file independent of the machine that produced it.

Libdoc records ``source`` as an absolute path of the installed package
(``C:\\...\\site-packages\\DocTest\\VisualTest.py``). The site needs the path
relative to the package root (``DocTest/VisualTest.py``) to link to GitHub
and to tell which library defines a keyword. Paths outside ``DocTest/`` (a
keyword inherited from another package) keep only their part from the
``site-packages`` directory on, or are dropped when that is not present.

The ``generated`` timestamp is removed so that a re-run of the same version
produces an identical file.

    python scripts/libdoc_normalize.py <in.json> <out.json>
"""

import json
import re
import sys

PACKAGE = re.compile(r"(?:^|[\\/])((?:DocTest)[\\/].+)$")
SITE_PACKAGES = re.compile(r"[\\/]site-packages[\\/](.+)$")


def relative_source(source):
    if not source:
        return source
    for pattern in (PACKAGE, SITE_PACKAGES):
        match = pattern.search(source)
        if match:
            return match.group(1).replace("\\", "/")
    return None


def normalize(spec):
    spec.pop("generated", None)
    spec["source"] = relative_source(spec.get("source"))
    for group in ("inits", "keywords"):
        for item in spec.get(group, []):
            item["source"] = relative_source(item.get("source"))
    return spec


def main(src, dst):
    with open(src, encoding="utf-8") as handle:
        spec = json.load(handle)
    with open(dst, "w", encoding="utf-8", newline="\n") as handle:
        json.dump(normalize(spec), handle, ensure_ascii=False, indent=1)
        handle.write("\n")


if __name__ == "__main__":
    main(*sys.argv[1:3])
