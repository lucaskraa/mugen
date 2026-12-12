from pack import *

root = Path("arcade14")
import shutil

if root.exists():
    raise SystemExit("Choose an empty output directory")
with zipfile.ZipFile("packs/fx.zip", "w", compression=zipfile.ZIP_DEFLATED) as z:
    for fn in ["fx.json", "fx.webp"]:
        z.writestr("assets/arc14/" + fn, Path("out", fn).read_bytes())
q = []
for id in base + forms + add + ["fx"]:
    if id in sys.argv[1:]:
        continue
    data = Path("packs", id + ".zip").read_bytes()
    d = root / id
    d.mkdir(exist_ok=True, parents=True)
    row = dict(id=id, hash=hashlib.sha256(data).hexdigest())
    if id in forms:
        row.update(formOf=base[forms.index(id)], inBattle=id != "vegeta_ssj")
    q.append(row)
    for j in range(0, len(data), 735000):
        (d / f"{j//735000:02}.bin").write_bytes(data[j : j + 735000])
(root / "index.json").write_text(json.dumps(q, indent=2) + "\n")
