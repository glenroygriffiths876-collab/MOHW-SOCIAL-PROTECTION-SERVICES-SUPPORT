"""Repair only obsolete hub QR destinations in the bundled manual.

Fails without publishing if a verified, project-specific QR cannot be located.
Preserves all other QR codes and checks the rendered change before writing.
"""
import io
import json
import re
import tempfile
from pathlib import Path
from urllib.parse import urlsplit

import fitz
import numpy as np
import qrcode
import zxingcpp

ROOT = Path("assets/manual")
MANIFEST = ROOT / "manifest.json"
TARGET = "https://socialsupport.beginningconcepts.org/"
manifest = json.loads(MANIFEST.read_text())
parts = [Path(p) for p in manifest["parts"]]
original = b"".join(p.read_bytes() for p in parts)
assert len(original) == manifest["byteLength"]

def old_hub_url(value):
    try:
        u = urlsplit(value)
    except ValueError:
        return False
    host = (u.hostname or "").lower()
    path = u.path.lower()
    if u.scheme not in ("http", "https"):
        return False
    if host == "socialsupport.beginningconcepts.org":
        return value.rstrip("/") != TARGET.rstrip("/")
    if host in ("glenroygriffiths876-collab.github.io", "beginningconceptsorg-svg.github.io"):
        return "social-protection" in path or "socialsupport" in path or "social-support" in path
    if host.endswith(".pages.dev") or host.endswith(".workers.dev"):
        return bool(re.search(r"social.?protection|social.?support|mohw.?social", host))
    return host == "github.com" and "/mohw-social-protection-services-support" in path

def scan(page, scale=2.5):
    pm = page.get_pixmap(matrix=fitz.Matrix(scale, scale), colorspace=fitz.csRGB, alpha=False)
    image = np.frombuffer(pm.samples, dtype=np.uint8).reshape(pm.height, pm.width, 3)
    out = []
    for code in zxingcpp.read_barcodes(image, formats=zxingcpp.BarcodeFormat.QRCode):
        p = code.position
        pts = (p.top_left, p.top_right, p.bottom_left, p.bottom_right)
        box = fitz.Rect(min(x.x for x in pts)/scale, min(x.y for x in pts)/scale,
                        max(x.x for x in pts)/scale, max(x.y for x in pts)/scale)
        out.append((code.text, box))
    return out

def scan_all(doc):
    results = []
    for i, page in enumerate(doc):
        codes = scan(page)
        if not codes:
            codes = scan(page, 3.5)
        for value, rect in codes:
            results.append((i, value, rect))
    return results

qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M, border=4, box_size=12)
qr.add_data(TARGET)
qr.make(fit=True)
png = io.BytesIO()
qr.make_image(fill_color="black", back_color="white").save(png, format="PNG")
with tempfile.TemporaryDirectory() as td:
    temp = Path(td) / "manual.pdf"
    temp.write_bytes(original)
    doc = fitz.open(temp)
    before = scan_all(doc)
    for i, value, rect in before:
        print(f"Page {i+1}: QR destination {value!r}, bounds {rect}", flush=True)
    changes = [(i, value, rect) for i, value, rect in before if old_hub_url(value)]
    if not changes:
        if any(v.rstrip("/") == TARGET.rstrip("/") for _, v, _ in before):
            print("Canonical QR already present. No PDF changes.")
            raise SystemExit(0)
        raise SystemExit("No positively identified obsolete project QR. Manual unchanged; review logged destinations.")
    renders = {}
    for i, value, rect in changes:
        page = doc[i]
        if page.rotation != 0:
            raise SystemExit("Rotated page requires visual inspection. Manual unchanged.")
        if rect.width < 25 or rect.height < 25 or abs(rect.width/rect.height-1) > .12:
            raise SystemExit("QR bounds unsuitable for automatic replacement. Manual unchanged.")
        if i not in renders:
            pm = page.get_pixmap(matrix=fitz.Matrix(2,2), alpha=False)
            renders[i] = (np.frombuffer(pm.samples,dtype=np.uint8).copy().reshape(pm.height,pm.width,pm.n),[])
        # Replace only the decoded symbol area plus a minimal edge tolerance.
        area = fitz.Rect(rect.x0-0.75,rect.y0-0.75,rect.x1+0.75,rect.y1+0.75) & page.rect
        renders[i][1].append(area)
        page.draw_rect(area,color=None,fill=(1,1,1),overlay=True)
        page.insert_image(area,stream=png.getvalue(),overlay=True)
        for link in page.get_links():
            if link.get("kind") == fitz.LINK_URI and link.get("uri") == value:
                link["uri"] = TARGET
                page.update_link(link)
    doc.saveIncr()
    doc.close()
    corrected = fitz.open(temp)
    after = scan_all(corrected)
    from collections import Counter
    expected = Counter((i, TARGET if old_hub_url(v) else v) for i,v,_ in before)
    actual = Counter((i,v) for i,v,_ in after)
    if actual != expected:
        raise SystemExit(f"QR decoding verification failed. Expected {expected}; got {actual}. Manual unchanged.")
    for i,(prior,areas) in renders.items():
        pm = corrected[i].get_pixmap(matrix=fitz.Matrix(2,2),alpha=False)
        now = np.frombuffer(pm.samples,dtype=np.uint8).reshape(pm.height,pm.width,pm.n)
        diff = np.any(prior != now,axis=2)
        for area in areas:
            x0=max(0,int(area.x0*2)-3);y0=max(0,int(area.y0*2)-3)
            x1=min(pm.width,int(area.x1*2)+4);y1=min(pm.height,int(area.y1*2)+4)
            diff[y0:y1,x0:x1]=False
        if diff.any():
            raise SystemExit("Unexpected visual changes outside QR bounds. Manual unchanged.")
    corrected.close()
    result = temp.read_bytes()
    assert result.startswith(b"%PDF-") and len(result) < 100*1024*1024
    # Preserve the manifest part names and order. Only the last part changes for an incremental save.
    assert result.startswith(original), "PDF was not saved incrementally"
    parts[-1].write_bytes(parts[-1].read_bytes() + result[len(original):])
    manifest["byteLength"] = len(result)
    MANIFEST.write_text(json.dumps(manifest,indent=2)+"\n")
    assert b"".join(p.read_bytes() for p in parts)==result
    print(f"Corrected and verified {len(changes)} embedded QR code(s). All other QR codes and page artwork preserved.")
