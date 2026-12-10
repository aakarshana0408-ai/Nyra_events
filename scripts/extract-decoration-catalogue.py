"""Extract original embedded artwork; never render whole PDF pages as designs.

Requires PyMuPDF and Pillow. Pass the original PDF path as the only argument.
The image mapping is specific to the supplied, checksum-verified four-page PDF.
"""
import hashlib
import shutil
import sys
from pathlib import Path

import fitz
from PIL import Image

root = Path(__file__).resolve().parents[1]
source = Path(sys.argv[1]).resolve()
expected = "5c47912314540462f9f5a44fa1780dc4111e91b954be564ae5db7b074a1dfd77"
if hashlib.sha256(source.read_bytes()).hexdigest() != expected:
    raise SystemExit("The source differs from the approved catalogue. Review its design-to-image mapping before extracting.")
output = root / "public/images/decoration"
output.mkdir(parents=True, exist_ok=True)
catalogues = root / "public/catalogues"
catalogues.mkdir(parents=True, exist_ok=True)
with fitz.open(source) as doc:
    if len(doc) != 4:
        raise SystemExit("Expected the original four-page catalogue.")
    for number, xref in enumerate(range(56, 66), 1):
        pix = fitz.Pixmap(doc, xref)
        image = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
        image.save(output / f"design-{number:02d}.webp", "WEBP", quality=92, method=6)
shutil.copyfile(source, catalogues / "Nyra-Stage-Decoration-Catalogue.pdf")
print("Extracted all ten original images and copied the unchanged four-page PDF.")
