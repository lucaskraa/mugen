import json, zipfile, hashlib, sys, io
from pathlib import Path


def clean(f):
    name = f["id"]
    actions = f["actions"]
    # The source sheets include control fills, test sprites and unused continuations.
    # Keep the source archive intact. Apply audited changes to the runtime copy.
    if name == "asta":
        for pose in f["layers"]:
            # Grimoire shadow. Keep the animated book and remove the opaque mask.
            pose[:] = [
                l
                for l in pose
                if l[0] not in {1, 3, 4, 5, 7, 8, 9, 11, 13, 14, 15, 16, 18, 19, 20, 21}
            ]
        # Embedded Naruto test frames in the recovery of the fourth slash.
        # Maintain the full recovery time on Asta's last pose.
        a = actions["attack4"]
        last = None
        for frame in a["frames"]:
            if any(l[0] in (68, 69) for l in f["layers"][frame[0]]):
                frame[0] = last
            else:
                last = frame[0]
        # Active sweep of the nested red slashes. Bounds come from transformed artwork.
        a = actions["upSuper"]
        hits = []
        t = 0
        for pose, d in a["frames"]:
            boxes = [
                [max(0, l[8]), l[9], l[10], l[11]]
                for l in f["layers"][pose]
                if 90 <= l[0] <= 97 and l[7] > 0.15
            ]
            if not hits or hits[-1][1] != boxes:
                hits.append([t, boxes])
            t += d
        a["hitFrames"] = hits
        for a in actions.values():
            last = {}
            events = []
            for t, clip in a["soundEvents"]:
                if clip.endswith("/98.mp3") and t - last.get(clip, -1) < 0.45:
                    continue
                last[clip] = t
                events.append([t, clip])
            a["soundEvents"] = events
    if name == "ay":
        for pose in f["layers"]:
            for l in pose:
                if l[0] in [2, 3, 4] and len(l) > 3:
                    l[7] *= 0.24
            pose.sort(key=lambda l: l[0] not in [2, 3, 4])
    if name == "gon":
        # After the downed pose the export contains 1,215 empty ticks and unrelated clips.
        a = actions["lose"]
        assert not f["layers"][a["frames"][4][0]]
        a.update(
            frames=a["frames"][:4],
            sourceFrameCount=66,
            soundEvents=a["soundEvents"][:1],
            hitFrames=[],
        )
    if name == "new_naruto":
        f["light"] = sorted(
            set(f.get("light", [])) | set(range(317, 320)) | set(range(321, 325))
        )


def merge(site, root, r):
    index = json.loads((root / "index.json").read_text())
    forms = r["forms"] = {}
    for entry in index:
        name = entry["id"]
        payload = b"".join(p.read_bytes() for p in sorted((root / name).glob("*.bin")))
        if hashlib.sha256(payload).hexdigest() != entry["hash"]:
            raise ValueError("Bad pack " + name)
        with zipfile.ZipFile(io.BytesIO(payload)) as z:
            for file in z.namelist():
                assert file.startswith("assets/arc14/") and ".." not in Path(file).parts
                if file.endswith("/actor.json"):
                    f = json.loads(z.read(file))
                elif file.endswith("/fx.json"):
                    r["effects"].update(json.loads(z.read(file)))
                else:
                    z.extract(file, site)
        if name == "fx":
            continue
        assert name == f["id"]
        clean(f)
        for a in f["actions"].values():
            assert (
                round(sum(d for i, d in a["frames"]) * f["sourceFPS"])
                == a["sourceFrameCount"]
            )
            assert all((site / path).is_file() for t, path in a["soundEvents"])
        if "formOf" in entry:
            parent = next(p for p in r["fighters"] if p["id"] == entry["formOf"])
            parent["alternate"] = name
            if entry["inBattle"]:
                assert len(parent["actions"]["transform"]["frames"]) > 1
                parent["nextForm"] = name
            forms[name] = f
        else:
            existing = next(
                (i for i, p in enumerate(r["fighters"]) if p["id"] == name), None
            )
            if existing is None:
                r["fighters"].append(f)
            else:
                r["fighters"][existing] = f
    assert len(set(f["id"] for f in r["fighters"])) == len(r["fighters"])


if __name__ == "__main__":
    site = Path(sys.argv[1])
    r = json.loads((site / "roster.json").read_text())
    merge(site, Path(__file__).parent / "arcade14", r)
    for filename, content in [
        ("roster.json", json.dumps(r, ensure_ascii=False, separators=(",", ":"))),
        (
            "roster.js",
            "window.ROSTER="
            + json.dumps(r, ensure_ascii=False, separators=(",", ":"))
            + ";\n",
        ),
    ]:
        (site / filename).write_text(content)
    audit_file = site / "conversion-audit.json"
    audit = json.loads(audit_file.read_text())
    audit["notes"] = [s for s in audit["notes"] if not s.startswith("Byakuya:")]
    audit["notes"] += [
        "Byakuya uses the 122-tick continuation for his neutral super.",
        "Source placements, StartSound and frame labels are imported. Scripted movement, attack response and Goku shot travel are web adaptations.",
    ]
    audit["reviewedAdditions"] += [f["id"] for f in r["fighters"][25:]]
    audit["selectableForms"] = list(r["forms"])
    audit["inBattle"] = {
        f["id"]: f["nextForm"] for f in r["fighters"] if f.get("nextForm")
    }
    audit_file.write_text(json.dumps(audit, ensure_ascii=False, indent=2))

    # Runtime modules are shipped as source, without patching generated JS.
    from shutil import copytree, copyfile
    packs = Path(__file__).parent
    copytree(packs / "arcade15", site / "arcade15", dirs_exist_ok=True)
    for module in ("effect-timeline", "sprite-contact"):
        copyfile(packs / "recovery" / (module + ".cjs"), site / "arcade15" / (module + ".js"))
