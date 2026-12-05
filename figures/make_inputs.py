"""Create the input files the figures compare, in figures/inputs/.

Every input is either drawn here or derived from a synthetic document, so the
site can publish all of them (see inputs/SOURCES.md):

- label_*.png, badge_*.png, status_*.png: drawn with Pillow and the site's
  own fonts (SIL OFL 1.1).
- invoice*.pdf: synthetic invoices generated with ReportLab, copied from the
  DocTest repository's testdata/ (pass its path).
- invoice*.ps: PostScript print jobs converted from those PDFs with
  Ghostscript (gs or gswin64c must be on PATH).

    python figures/make_inputs.py <path to robotframework-doctestlibrary/testdata>
"""

import json
import re
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
INPUTS = HERE / "inputs"
FONTS = HERE.parent / "app" / "assets" / "fonts"

WHITE = (255, 255, 255)
INK = (22, 25, 28)
DIM = (79, 88, 97)
# A red and a green with the same grey value (0.299 R + 0.587 G + 0.114 B = 88):
# a grayscale comparison cannot tell them apart.
RED = (200, 40, 40)
GREEN = (0, 140, 50)


def font(name, size):
    return ImageFont.truetype(str(FONTS / name), size)


def label(ship_date):
    """A shipping label; only the ship date differs between the two versions."""
    img = Image.new("RGB", (640, 380), WHITE)
    d = ImageDraw.Draw(img)
    d.rectangle([8, 8, 631, 371], outline=INK, width=3)
    d.text((32, 28), "SHIPPING LABEL", font=font("space-grotesk-latin-600-normal.woff2", 34), fill=INK)
    d.line([32, 82, 608, 82], fill=INK, width=2)
    body = font("inter-latin-400-normal.woff2", 24)
    bold = font("inter-latin-600-normal.woff2", 24)
    rows = [("Order", "48213"), ("Ship date", ship_date), ("Weight", "12.4 kg"), ("To", "Example Store, Main Street 1")]
    mono = font("jetbrains-mono-latin-400-normal.woff2", 24)
    for i, (key, value) in enumerate(rows):
        y = 104 + i * 44
        d.text((32, y), key, font=body, fill=DIM)
        # The date is set in a monospaced face, so both versions have the same
        # width and a text pattern mask found on the reference covers both.
        d.text((190, y), value, font=mono if key == "Ship date" else bold, fill=INK)
    for i in range(48):  # barcode-like bars, identical in both versions
        x = 32 + i * 12
        d.rectangle([x, 300, x + (3 if i % 3 else 6), 350], fill=INK)
    return img


def badge(offset):
    """A 'PAID' stamp on an otherwise identical page, moved by `offset` pixels."""
    img = Image.new("RGB", (480, 260), WHITE)
    d = ImageDraw.Draw(img)
    d.text((24, 20), "Invoice 2026-0815", font=font("inter-latin-600-normal.woff2", 26), fill=INK)
    d.text((24, 64), "Total due: 1,240.00", font=font("inter-latin-400-normal.woff2", 22), fill=DIM)
    x, y = 250 + offset, 130
    d.rounded_rectangle([x, y, x + 170, y + 70], radius=10, outline=INK, width=4)
    d.text((x + 34, y + 12), "PAID", font=font("space-grotesk-latin-600-normal.woff2", 40), fill=INK)
    return img


def status(color):
    """A status bar whose color changes while its brightness stays the same.

    The bar is a solid, unsmoothed rectangle with no text on it, so every pixel
    has exactly the same grey value in both versions: only the color check can
    see the change.
    """
    img = Image.new("RGB", (480, 200), WHITE)
    d = ImageDraw.Draw(img)
    d.text((24, 20), "Build status: deployed", font=font("inter-latin-600-normal.woff2", 26), fill=INK)
    d.rectangle([24, 80, 300, 160], fill=color)
    return img


def datamatrix(text):
    """A Data Matrix code on a white page, encoded with pylibdmtx."""
    from pylibdmtx.pylibdmtx import encode

    code = encode(text.encode("ascii"))
    symbol = Image.frombytes("RGB", (code.width, code.height), code.pixels).resize((code.width * 2, code.height * 2), Image.NEAREST)
    img = Image.new("RGB", (480, 280), WHITE)
    ImageDraw.Draw(img).text((24, 20), "Parcel 48213", font=font("inter-latin-600-normal.woff2", 26), fill=INK)
    img.paste(symbol, (24, 70))
    return img


def label_date_mask():
    """Coordinates mask over the ship date value of label()."""
    return [{"page": "all", "name": "Ship date", "type": "coordinates", "unit": "px",
             "x": 180, "y": 142, "width": 260, "height": 40}]


def ghostscript():
    for name in ("gs", "gswin64c", "gswin32c"):
        path = shutil.which(name)
        if path:
            return path
    sys.exit("Ghostscript (gs or gswin64c) is not on PATH.")


def main(testdata):
    INPUTS.mkdir(exist_ok=True)
    label("2026-11-30").save(INPUTS / "label_reference.png")
    label("2026-12-05").save(INPUTS / "label_candidate.png")
    # LF on every OS: the file's hash is recorded in the manifest.
    (INPUTS / "label_date_mask.json").write_text(json.dumps(label_date_mask(), indent=2) + "\n", encoding="utf-8", newline="\n")
    badge(0).save(INPUTS / "badge_reference.png")
    badge(3).save(INPUTS / "badge_moved.png")
    badge(0).crop((240, 120, 430, 210)).save(INPUTS / "paid_stamp.png")
    datamatrix("DOCTEST-48213").save(INPUTS / "datamatrix.png")
    status(RED).save(INPUTS / "status_red.png")
    status(GREEN).save(INPUTS / "status_green.png")

    for name in ("invoice.pdf", "invoice_diff_date_id.pdf", "invoice_moved.pdf"):
        shutil.copyfile(Path(testdata) / name, INPUTS / name)
    gs = ghostscript()
    for name in ("invoice", "invoice_diff_date_id"):
        target = INPUTS / (name + ".ps")
        subprocess.run([gs, "-q", "-dBATCH", "-dNOPAUSE", "-dSAFER", "-sDEVICE=ps2write",
                        f"-sOutputFile={target}", str(INPUTS / (name + ".pdf"))], check=True)
        # ps2write stamps the conversion time; a fixed date keeps the file,
        # and its hash in the manifest, the same on every run.
        data = re.sub(rb"%%CreationDate: [^\r\n]*", b"%%CreationDate: D:20260101000000Z", target.read_bytes(), count=1)
        target.write_bytes(data)
    print(f"Inputs written to {INPUTS}")


if __name__ == "__main__":
    main(sys.argv[1])
