"""Inventory the built site. SWF and Android digests are historical evidence only."""
import hashlib
import json
import sys
from pathlib import Path

root = Path(__file__).resolve().parent
site = Path(sys.argv[1])
flash = root.parent / "flash-packs"
read = lambda file: json.loads(file.read_text(encoding="utf8"))
roster = read(site / "roster.json")
report = read(site / "fidelity-report.json")
source = read(root / "source-audit.json")
android = read(flash / "android-inventory.json")
effects = read(flash / "effect-inventory.json")
forms = roster["fighters"] + list(roster["forms"].values())
owners = {}
rates = {}
required = set()


def link(name, owner, fps=None):
    if name:
        required.add(name)
        owners.setdefault(name, set()).add(owner)
        if fps:
            rates[name] = fps


for fighter in forms:
    name = fighter["id"]
    for key in ("atlas", "motionAtlas", "bonusAtlas", "recoveredAtlas"):
        link(fighter.get(key), name, fighter["sourceFPS"])
    for key in ("portrait", "bigPortrait", "barPortrait", "hurtSound"):
        link(fighter.get(key), name)
    for action in fighter["actions"].values():
        for time, path in action.get("soundEvents", []):
            link(path, name)
for stage in roster["stages"]:
    for key in ("image", "front", "preview"):
        link(stage.get(key), stage["id"], stage["sourceFPS"])
for name, effect in roster["effects"].items():
    link(effect["atlas"], name, effect.get("fps", 30))


def dimensions(blob):
    if blob[:4] == b"\x89PNG":
        return [int.from_bytes(blob[i:i+4], "big") for i in (16,20)]
    if blob[8:12] == b"WEBP":
        if blob[12:16] == b"VP8X":
            return [1+int.from_bytes(blob[i:i+3], "little") for i in (24,27)]
        if blob[12:16] == b"VP8L":
            word = int.from_bytes(blob[21:25], "little")
            return [1+(word & 16383),1+((word >> 14) & 16383)]
        if blob[12:16] == b"VP8 ":
            return [int.from_bytes(blob[i:i+2], "little") & 16383 for i in (26,28)]
    if blob[:2] == b"\xff\xd8":
        i=2
        while i+9<len(blob) and blob[i]==255:
            if blob[i+1] in (192,193,194):
                return [int.from_bytes(blob[i+j:i+j+2],"big") for j in (7,5)]
            i+=2+int.from_bytes(blob[i+2:i+4],"big")
    return None


assets = {}
for file in sorted(site.rglob("*")):
    path=file.relative_to(site).as_posix()
    if not file.is_file() or path in ("inventory.json",".nojekyll"):
        continue
    blob=file.read_bytes()
    assets[path]=dict(sha256=hashlib.sha256(blob).hexdigest(),bytes=len(blob),
        dimensions=dimensions(blob),fps=rates.get(path),format=file.suffix[1:],
        referencedBy=sorted(owners.get(path,[])),
        status="roster" if path in owners else "packaged; usage not inferred")
missing=sorted(required-assets.keys())
if missing:
    raise ValueError("Missing assets: "+str(missing))
legacy={Path(r["path"]).name:r["sha256"] for r in android["files"]}
legacy["effect.swf"]=effects["sha256"]
legacy["Jump_Mugen_Web.zip"]="911612f4e75f198dac5a61571c79510376b7e3da63a901daf134c9f8ee783d67"
expected=("fighter1.7z fighter2.7z fighter3.7z fighter4.7z launch.swf effect.swf face.zip map.zip sounds.zip "
          "fz.zip config.zip font.zip Jump_Mugen_Web.zip AndroidManifest.xml classes.dex lib.zip META-INF.zip res.zip resources.arsc")
metadata={name:dict(status="original absent",historicalSHA256=legacy.get(name)) for name in expected.split()}
bgm=["assets/bgm/"+s+".mp3" for s in "loading op select continue back congratulation win winloop".split()]
data=dict(version=15,origin="web-first.yml / web-packs",assets=assets,
    historicalSWF=source,originalInputs=metadata,missingBgm=[x for x in bgm if x not in assets],
    historicalEffectSymbols=effects["exportedSymbols"],runtimeEffects=list(roster["effects"]),
    playableEntries=len(forms),verifiedOriginals=0,certified=report["validated"],
    stageCount=len(roster["stages"]),animatedPending=[s["id"] for s in roster["stages"] if s["sourceNestedFrames"]>1])
(site/"inventory.json").write_text(json.dumps(data,ensure_ascii=False,indent=2)+"\n")
print("Files",len(assets),"roster dependencies",len(required),"metadata records",len(source),
      "distinct SWF hashes",len({v["sha256"] for v in source.values()}),"forms",len(forms),
      "stages pending",len(data["animatedPending"]),"certified",data["certified"])
