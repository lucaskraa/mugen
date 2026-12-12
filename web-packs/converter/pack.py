from pathlib import Path
import io, zipfile, hashlib, json, shutil, sys
from PIL import Image

base = "goku byakuya new_naruto ichigo aizen vegeta".split()
forms = "goku_ssj byakuya_bankai naruto_sm_wc ichigo_bankai aizen_hf vegeta_ssj".split()
add = "asta bakugo ay bad camus chiyo choji cooler_4th dabi cell_perfect blackbeard genos dio yusuke gon".split()


def pack(id):
    path = Path("out", id)
    dir = Path("packs", id + ".zip")
    if dir.exists():
        return
    with zipfile.ZipFile(dir, "w", compression=zipfile.ZIP_DEFLATED) as z:
        for p in sorted(path.iterdir()):
            data = p.read_bytes()
            if p.name == "sprites.webp" and len(data) > 1750000:
                im = Image.open(p)
                stream = io.BytesIO()
                im.save(stream, "WEBP", quality=96, method=4, exact=True)
                data = stream.getvalue() if stream.tell() < len(data) else data
            z.writestr("assets/arc14/" + id + "/" + p.name, data)
    print(id, dir.stat().st_size // 1024, flush=True)


if __name__ == "__main__":
    for id in base + forms + add:
        pack(id)
