#!/usr/bin/env python3
"""Self-check for the reader: every field, and the AI/C2PA flag explains itself.

Run with the app's own venv:  .venv/bin/python tests/check_web_describe.py
"""
import importlib.util
import io
import tempfile
from pathlib import Path

from PIL import Image

APP = Path(__file__).resolve().parents[1] / "web" / "app.py"
_spec = importlib.util.spec_from_file_location("mn_web_app", APP)
app_mod = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(app_mod)


def build_probe(path):
    img = Image.new("RGB", (8, 8), (1, 2, 3))
    exif = img.getexif()
    exif[272] = "EOS R5 Mark II"
    gps = exif.get_ifd(0x8825)
    gps[1], gps[2] = "S", (37.0, 49.0, 12.34)
    gps[3], gps[4] = "E", (144.0, 58.0, 5.55)
    buf = io.BytesIO()
    img.save(buf, "JPEG", exif=exif.tobytes())
    xmp = (b'<x:xmpmeta><rdf:RDF><rdf:Description Iptc4xmpExt:DigitalSourceType='
           b'"http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia"'
           b'/><dc:title>a title far longer than the sixty four character manifest summary limit'
           b'</dc:title></rdf:RDF></x:xmpmeta>')
    path.write_bytes(buf.getvalue() + xmp)


def main():
    with tempfile.TemporaryDirectory() as tmp:
        probe = Path(tmp) / "probe.jpg"
        build_probe(probe)
        report = app_mod.describe(probe)
    values = {f["tag"]: f["value"] for f in report["findings"]}
    assert values["gps position"] == "-37.820094, 144.968208", values.get("gps position")
    assert "trainedAlgorithmicMedia x1" in values["AI/C2PA provenance"], values.get("AI/C2PA provenance")
    assert "declared: http://cv.iptc.org" in values["AI/C2PA provenance"]
    assert len(report["findings"]) == report["findings_total"]
    assert max(len(v) for v in values.values()) > 64, "values must not be summary-truncated"
    print("ok:", len(report["findings"]), "fields;", report["flags"])


if __name__ == "__main__":
    main()
