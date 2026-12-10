import hashlib,json,sys,zipfile,pathlib,stat,shutil
from PIL import Image
src=pathlib.Path(sys.argv[1]); dst=pathlib.Path(sys.argv[2])
expected="911612f4e75f198dac5a61571c79510376b7e3da63a901daf134c9f8ee783d67"
with src.open("rb") as f:
    if hashlib.file_digest(f,"sha256").hexdigest()!=expected: raise SystemExit("Archive hash mismatch")
dst.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(src) as z:
    seen=set(); total=0
    for i in z.infolist():
        p=pathlib.PurePosixPath(i.filename)
        if p.is_absolute() or ".." in p.parts or "\\" in i.filename or i.filename in seen or stat.S_ISLNK(i.external_attr>>16): raise SystemExit("Unsafe zip entry: "+i.filename)
        seen.add(i.filename);total+=i.file_size
        if total>900*1024*1024: raise SystemExit("Pages size guard")
        if i.is_dir():continue
        target=dst.joinpath(*p.parts);target.parent.mkdir(parents=True,exist_ok=True)
        with z.open(i) as f,target.open("wb") as o:shutil.copyfileobj(f,o)
r=json.loads((dst/"roster.json").read_text())
assert len(r["fighters"])==308 and len({f["id"] for f in r["fighters"]})==308
assert len(r["stages"])==59 and not r["errors"]
assert (dst/"roster.js").read_text().startswith("window.ROSTER=")
for f in r["fighters"]:
    with Image.open(dst/f["atlas"]) as im:
        w,h=im.size;im.verify()
    assert all(0<=x and 0<=y and rw>0 and rh>0 and x+rw<=w and y+rh<=h for x,y,rw,rh,*_ in f["rects"]),f["id"]
    assert all(f["actions"].get(a,{}).get("frames") for a in ("idle","attack","skill","super")),f["id"]
    for a in f["actions"].values():
        assert all(0<=i<len(f["rects"]) and d>0 for i,d in a["frames"]),f["id"]
    for k in ("portrait","bigPortrait","barPortrait","hurtSound"):
        if k in f:assert (dst/f[k]).is_file(),f[k]
for m in r["stages"]:
    with Image.open(dst/m["image"]) as im:im.verify()
for f in r["effects"].values():
    with Image.open(dst/f["atlas"]) as im:im.verify()
assert all((dst/p).is_file() for p in ("index.html","game.js","style.css","assets/ui/startup_png.jpg","assets/movelist.jpg"))
print("Static validation passed:",len(r["fighters"]),"forms;",len(r["stages"]),"stages; bytes",total)
