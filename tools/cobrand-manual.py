"""Add an institutional title sheet to the bundled guide without editing source pages."""
import hashlib
import json
from pathlib import Path
import tempfile
import fitz

root = Path("assets/manual")
manifest_path = root / "manifest.json"
manifest = json.loads(manifest_path.read_text())
parts = [Path(p) for p in manifest["parts"]]
original = b"".join(p.read_bytes() for p in parts)
assert len(original) == manifest["byteLength"]
logo = Path("assets/mohw-eehcsd-lockup.png")
marker = "MOHW AND EEHCSD | DIGITAL GUIDE EDITION"

def signature(page, offset=0):
    pix = page.get_pixmap(matrix=fitz.Matrix(1,1), alpha=False)
    links = []
    for l in page.get_links():
        target = l.get("page")
        if isinstance(target,int) and target >= 0 and l.get("kind") == fitz.LINK_GOTO:
            target -= offset
        links.append((l.get("kind"), tuple(l["from"]), l.get("uri"),target,l.get("file"),str(l.get("to"))))
    return (tuple(page.rect),page.get_text(),hashlib.sha256(pix.samples).hexdigest(),links)

with tempfile.TemporaryDirectory() as folder:
    p = Path(folder) / "guide.pdf"
    p.write_bytes(original)
    doc = fitz.open(p)
    if marker in doc[0].get_text():
        print("Institutional title sheet already present.")
        raise SystemExit(0)
    count = len(doc)
    before = [signature(pg) for pg in doc]
    toc = doc.get_toc()
    width, height = doc[0].rect.width, doc[0].rect.height
    page = doc.new_page(pno=0,width=width,height=height)
    navy = (0.071,0.188,0.345)
    blue = (0.095,0.39,0.65)
    gray = (0.23,0.31,0.39)
    page.draw_rect(page.rect,color=None,fill=(1,1,1))
    page.draw_rect(fitz.Rect(0,height*.30,width,height*.75),color=None,fill=navy)
    page.insert_image(fitz.Rect(width*.08,height*.07,width*.92,height*.24),filename=str(logo),keep_proportion=True)
    def box(y1,y2,text,size,color,font="helv"):
        result=page.insert_textbox(fitz.Rect(width*.08,height*y1,width*.92,height*y2),text,fontsize=size,fontname=font,color=color,align=1)
        assert result >= 0, f"Title sheet overflow: {text}"
    box(.257,.30,marker,min(width*.017,10),gray,"hebo")
    box(.36,.61,"Social Protection\nServices Support Guide",min(width*.058,34),(1,1,1),"hebo")
    box(.62,.70,"Jamaica | Digital access and referral support",min(width*.026,15),(1,1,1))
    box(.80,.86,"November 2026 | Concept edition",min(width*.026,15),navy,"hebo")
    box(.87,.92,"socialsupport.beginningconcepts.org",min(width*.024,14),blue)
    page.insert_link({"kind":fitz.LINK_URI,"from":fitz.Rect(width*.1,height*.865,width*.9,height*.925),"uri":"https://socialsupport.beginningconcepts.org/"})
    box(.94,.985,"Institutional title sheet. Original guide follows unchanged.",min(width*.018,10),gray)
    if toc:
        # Maintain original bookmark destinations after inserting a title sheet.
        doc.set_toc([[level,title,number+1 if number>0 else number] for level,title,number in toc])
    doc.saveIncr()
    doc.close()
    result = p.read_bytes()
    assert result.startswith(original), "Expected incremental update"
    verified = fitz.open(p)
    assert len(verified)==count+1 and marker in verified[0].get_text()
    assert len(verified[0].get_images())>=1
    assert any(x.get("uri")=="https://socialsupport.beginningconcepts.org/" for x in verified[0].get_links())
    for i, expected in enumerate(before):
        assert signature(verified[i+1],1)==expected, f"Original page {i+1} changed; refusing publication."
    verified.close()
    parts[-1].write_bytes(parts[-1].read_bytes()+result[len(original):])
    manifest["byteLength"]=len(result)
    manifest_path.write_text(json.dumps(manifest,indent=2)+"\n")
    assert b"".join(p.read_bytes() for p in parts)==result
    print(f"Verified co-branded title sheet and all {count} unchanged original pages.")
