from render import *
import statistics, html, hashlib
from collections import Counter
from pathlib import Path

actions = dict(
    zip(
        "idle walk dash jumpStart jump jumpLoop fall land airAttack airSkill attack attack2 attack3 attack4 attack5 attack6 upAttack downAttack skill upSkill downSkill super upSuper downSuper airSuper guard guardHit hurt knockdown rise intro win lose transform".split(),
        "站立 走 瞬步 起跳 跳 跳中 落 落地 跳砍 跳招 砍1 砍2 砍3 砍4 砍5 砍6 砍技1 砍技2 招1 招2 招3 必杀 上必杀 超必杀 空中必杀 防御 防御恢复 被打 击飞_倒 起身 开场 胜利 失败 万解".split(),
    )
)
xml = Path("orig/fighter.xml").read_text()
catalog = {
    x[0]: x[1:]
    for x in re.findall(
        r'<fighter id="([^"]+)" name="([^"]+)"[^>]*>\s*<file url="assets/fighter/([^"]+).swf" startFrame="(\d+)"[^>]+>\s*<face url="assets/([^"]+)" big_url="assets/([^"]+)" bar_url="assets/([^"]+)"',
        xml,
    )
}
faces = zipfile.ZipFile("orig/face.zip")


def export(id):
    name, swf, no, face, big, bar = catalog[id]
    f = Flash("swfs/" + swf + ".swf")
    f.clipSheets = id in ("ichigo", "ichigo_bankai", "byakuya_bankai", "chiyo")
    fps = f.fps
    c = f.roots[int(no) - 1]
    labels = label(f.clips[c])
    total = len(f.clip(c))
    table = {v: k for k, v in labels.items()}
    path = Path("out", id)
    path.mkdir(exist_ok=True)

    def asset(filename, data):
        path.joinpath(filename).write_bytes(data)
        return "assets/arc14/" + id + "/" + filename

    def portrait(key):
        return asset(
            key.split("/")[-1], faces.read(key if key in faces.namelist() else face)
        )

    def sound(n):
        data = f.audio.get(n)
        if data and len(data) < 950000:
            return asset(str(n) + ".mp3", data)

    actor = dict(
        id=id,
        name=html.unescape(name),
        file="assets/fighter/" + swf + ".swf",
        timeline=c,
        startFrame=int(no),
        nativeTiming=True,
        sourceFPS=fps,
        actions={},
        layers=[],
        sprites=[],
        rects=[],
        portrait=portrait(face),
        bigPortrait=portrait(big),
        barPortrait=portrait(bar),
        soundCount=len(f.audio),
        review={
            "status": "timeline",
            "actionScriptReproduced": False,
            "knownTimelineGaps": {},
        },
    )
    if not (keys := [i for i, n in f.classes.items() if "hurt" in n.lower()]):
        keys = []
    if keys:
        actor["hurtSound"] = sound(keys[0])
    refs = {}
    ixs = {}
    sizes = []

    def sprite(k):
        if k not in refs:
            refs[k] = len(refs)
        return refs[k]

    def register(layers):
        if tuple(layers) in ixs:
            return ixs[tuple(layers)]
        boxes = []
        refs2 = []
        for k, x, y, a, b, d, e, alpha in layers:
            im, _ = f.image(k)
            bb = bounds((a, b, d, e, x, y), 0, 0, *im.size)
            if (
                max(abs(v) for v in bb) > 1600
                or bb[2] - bb[0] < 0.35
                or bb[3] - bb[1] < 0.35
            ):
                continue
            if im.width * im.height > 700000:
                continue
            boxes.append(bb)
            row = [sprite(k), x, y]
            if (a, b, d, e, alpha) != (1, 0, 0, 1, 1):
                row += [a, b, d, e, alpha, *bb]
            refs2.append(row)
        if boxes:
            x, y, r, b = [fn(v) for fn, v in zip((min, min, max, max), zip(*boxes))]
            rect = [
                0,
                0,
                max(1, round(r - x)),
                max(1, round(b - y)),
                round(x, 2),
                round(y, 2),
            ]
        else:
            rect = [0, 0, 1, 1, 0, 0]
        index = ixs[tuple(layers)] = len(ixs)
        actor["rects"].append(rect)
        actor["layers"].append(refs2)
        return index

    local_actions = actions.copy()
    if id == "ichigo_bankai":
        labels["起身 (B)"] = 879
        local_actions["riseAlt"] = "起身 (B)"
    for key, lb in local_actions.items():
        if lb not in labels:
            continue
        a = labels[lb]
        end = next((v for v in sorted(table) if v > a), total)
        while end in table and (
            (end == a + 1 and table[end] == "空中必杀")
            or (
                lb == "必杀"
                and (
                    table[end].startswith("必杀")
                    and not "old" in table[end]
                    or table[end] == "koiu"
                )
            )
            or (
                id in ("ichigo_bankai", "byakuya_bankai", "chiyo")
                and key == "airSkill"
                and table[end] in ("跳招1", "跳招2", "跳招3", "跳招loop")
            )
            or (lb == "招1" and table[end] in ("招11", "招12"))
        ):
            end = next((v for v in sorted(table) if v > end), total)
        # Bankai rise restarts at tick 20, followed by a separate cinematic.
        # Preserve the entire second branch as a gallery clip.
        if id == "ichigo_bankai" and key == "rise":
            assert a == 859 and end == 1031
            end = 879
        if end - a > 1500 and key != "lose":
            raise ValueError((key, a, end))
        poses = []
        hits = []
        events = []
        prev = []
        played = {}
        start = 0
        for j in range(a, end):
            layers, boxes, audio = f.frame(c, j)
            if id == "goku" and key == "skill":
                # The attach point is a child projectile clip, managed separately.
                layers = [
                    x for x in layers if x[0] not in (183, 185, 187, 189, 191, 193, 195)
                ]
            idx = register(layers)
            if key == "idle" and layers:
                k, x, y, aa, bb, dd, ee, *_ = layers[-1 if id == "asta" else 0]
                sizes.append(bounds((aa, bb, dd, ee, x, y), 0, 0, *f.image(k)[0].size))
            if poses and poses[-1][0] == idx:
                poses[-1][1] += 1
            else:
                poses.append([idx, 1])
            if boxes != prev:
                hits.append([(j - a) / fps, boxes])
                prev = boxes
            for n in dict.fromkeys(audio):
                if j - played.get(n, -20) < 3:
                    continue
                played[n] = j
                if file := sound(n):
                    events.append([(j - a) / fps, file])
        if not poses:
            continue
        if not any(actor["layers"][i] for i, t in poses):
            continue
        if not actor["layers"][poses[-1][0]] and key in [
            "lose",
            "win",
            "idle",
            "guard",
        ]:
            if len(poses) > 1:
                poses[-2][1] += poses.pop()[1]
        if len(set(i for i, t in poses)) < 2 and re.search(
            "attack|skill|super|transform", key, re.I
        ):
            print(id, "omitted static", key, flush=True)
            continue
        actor["actions"][key] = dict(
            label=lb,
            sourceFrameCount=end - a,
            sourceStart=a,
            frames=[[i, n / fps] for i, n in poses],
            soundEvents=events,
            hitFrames=hits,
        )
    if id == "goku":
        fx = []
        for j in range(len(f.clip(197))):
            layers = f.frame(197, j)[0]
            fx.append(register(layers))
        actor["actions"]["skill"]["projectile"] = {
            "sourceClip": 197,
            "poses": fx,
            "events": [
                [i - 288, round(M[4], 2), round(M[5], 2)]
                for i in range(288, 332)
                for k, M, alpha, n, t in f.clip(c)[i][0]
                if k == 197 and t == i
            ],
        }
        actor["actions"]["skill"]["hitFrames"] = []
    if not sizes:
        raise ValueError("empty idle")
    actor["foot"] = round(statistics.median(bb[3] for bb in sizes))
    actor["height"] = round(statistics.median(bb[3] - bb[1] for bb in sizes))
    # Keep the body separate from wide auras and effects.
    actor["bodyWidth"] = round(statistics.median(bb[2] - bb[0] for bb in sizes))
    images = [f.image(k)[0] for k in refs]
    # Limit high-resolution effect texels, never change stage units, poses or timing.
    total = sum(im.width * im.height for im in images)
    factors = {}
    blends = []
    ratio = min(1, math.sqrt(5300000 / total))
    for j, im in enumerate(images):
        if im.width * im.height > 9000 and im.width > 80:
            corners = [
                im.getpixel((int(a * (im.width - 1)), int(b * (im.height - 1))))
                for a, b in [(0, 0), (1, 1), (0, 1), (1, 0)]
            ]
            if sum(1 for px in corners if max(px[:3]) < 24 and px[3] > 220) >= 3:
                blends.append(j)
            if ratio < 0.96:
                w, h = im.size
                im = images[j] = im.resize(
                    (max(1, round(w * ratio)), max(1, round(h * ratio))),
                    Image.Resampling.LANCZOS,
                )
                factors[j] = [w / im.width, h / im.height]
    actor["light"] = blends
    for ls in actor["layers"]:
        for r in ls:
            if r[0] not in factors:
                continue
            fx, fy = factors[r[0]]
            if len(r) == 3:
                k, x, y = r
                w, h = images[k].size
                r.extend(
                    [1, 0, 0, 1, 1, x, y, round(x + w * fx, 2), round(y + h * fy, 2)]
                )
            r[3] = round(r[3] * fx, 5)
            r[4] = round(r[4] * fx, 5)
            r[5] = round(r[5] * fy, 5)
            r[6] = round(r[6] * fy, 5)

    w = max(1024, max(im.width + 2 for im in images))
    if sum(im.width * im.height for im in images) > 1600000:
        w = max(w, 2048)
    rects = [None] * len(images)
    x = y = row = 1
    unique = {}
    for j in sorted(range(len(images)), key=lambda i: -images[i].height):
        im = images[j]
        wid, ht = im.size
        code = im.size, hashlib.sha1(im.tobytes()).digest()
        if code in unique:
            rects[j] = rects[unique[code]]
            continue
        if x + wid >= w:
            y += row + 1
            x = row = 1
        rects[j] = [x, y, wid, ht]
        unique[code] = j
        x += wid + 1
        row = max(row, ht)
    atlas = Image.new("RGBA", (w, y + row + 1))
    actor["sprites"] = rects
    for j in unique.values():
        atlas.paste(images[j], tuple(rects[j][:2]))
    if atlas.height > 8192:
        raise ValueError(atlas.size)
    stream = io.BytesIO()
    atlas.save(stream, "WEBP", lossless=True, method=1)
    actor["atlas"] = asset("sprites.webp", stream.getvalue())
    path.joinpath("actor.json").write_text(
        json.dumps(actor, separators=(",", ":"), ensure_ascii=False)
    )
    print(
        id,
        c,
        actor["height"],
        actor["foot"],
        actor["bodyWidth"],
        len(actor["actions"]),
        atlas.size,
        sum(p.stat().st_size for p in path.iterdir()) // 1024,
        "KB",
        [
            k
            for k in "walk dash jump guard idle attack attack2 attack3 skill super upSuper downSuper intro win lose".split()
            if k not in actor["actions"]
        ],
        flush=True,
    )


if __name__ == "__main__":
    for id in sys.argv[1:]:
        try:
            export(id)
        except Exception as e:
            print(id, "ERROR", repr(e), flush=True)
