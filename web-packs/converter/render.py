from inspectswf import *
import io, zipfile, math, json
from PIL import Image
import numpy as np


class Bits:
    def __init__(self, b, i=0):
        self.b = b
        self.p = i * 8

    def get(self, n, s=False):
        if not n:
            return 0
        p = self.p
        self.p += n
        j = (self.p + 7) // 8
        x = (int.from_bytes(self.b[p // 8 : j], "big") >> (8 * j - self.p)) & (
            (1 << n) - 1
        )
        return x - (1 << n) if s and x >> (n - 1) else x

    def pos(self):
        return (self.p + 7) // 8

    def mat(self):
        a = d = 1
        b = c = 0
        if self.get(1):
            n = self.get(5)
            a = self.get(n, 1) / 65536
            d = self.get(n, 1) / 65536
        if self.get(1):
            n = self.get(5)
            b = self.get(n, 1) / 65536
            c = self.get(n, 1) / 65536
        n = self.get(5)
        return a, b, c, d, self.get(n, 1) / 20, self.get(n, 1) / 20

    def color(self):
        add = self.get(1)
        mul = self.get(1)
        n = self.get(4)
        alpha = 1
        if mul:
            alpha = [self.get(n, 1) / 256 for _ in range(4)][-1]
        if add:
            alpha += [self.get(n, 1) / 255 for _ in range(4)][-1]
        return max(0, min(1, alpha))

    def rect(self):
        n = self.get(5)
        x, r, y, b = [self.get(n, 1) / 20 for _ in range(4)]
        return x, y, r, b


I = (1, 0, 0, 1, 0, 0)


def mult(m, v):
    a, b, c, d, x, y = m
    A, B, C, D, X, Y = v
    return (
        a * A + c * B,
        b * A + d * B,
        a * C + c * D,
        b * C + d * D,
        a * X + c * Y + x,
        b * X + d * Y + y,
    )


def bounds(m, x, y, r, h):
    a, b, c, d, tx, ty = m
    X, Y = zip(
        *[(a * i + c * j + tx, b * i + d * j + ty) for i in [x, r] for j in [y, h]]
    )
    return [round(v, 2) for v in [min(X), min(Y), max(X), max(Y)]]


def decode(t, b):
    if t in [35, 21]:
        if t == 21:
            return Image.open(io.BytesIO(b[2:])).convert("RGBA")
        i = 6 + int.from_bytes(b[2:6], "little")
        im = Image.open(io.BytesIO(b[6:i])).convert("RGBA")
        if b[i:]:
            im.putalpha(Image.frombytes("L", im.size, zlib.decompress(b[i:])))
        return im
    fmt = b[2]
    w = u(b, 3)
    h = u(b, 5)
    if fmt == 5:
        p = (
            np.frombuffer(zlib.decompress(b[7:]), dtype=np.uint8)
            .reshape(h, w, 4)
            .astype(np.float32)
        )
        if t == 36:
            p[:, :, 1:] *= 255 / np.maximum(1, p[:, :, :1])
        else:
            p[:, :, 0] = 255
        return Image.fromarray(np.clip(p[:, :, [1, 2, 3, 0]], 0, 255).astype(np.uint8))
    if fmt == 3:
        n = b[7] + 1
        raw = zlib.decompress(b[8:])
        c = 4 if t == 36 else 3
        pal = np.frombuffer(raw[: n * c], dtype=np.uint8).reshape(n, c)
        idx = np.frombuffer(raw[n * c :], dtype=np.uint8).reshape(h, -1)[:, :w]
        return Image.fromarray(pal[idx]).convert("RGBA")
    raise ValueError(fmt)


def movie(b, masks):
    limits = {}
    stage = {}
    seq = []
    sounds = []
    for t, v in tags(b, 4):
        if t == 1:
            depths = sorted(stage)
            masks.append([(depth, limits.get(depth, 0)) for depth in depths])
            seq.append(([stage[k] for k in depths], sounds))
            sounds = []
            continue
        if t == 15 and not (v[2] & 32):
            sounds.append(u(v))
        if t == 28:
            stage.pop(u(v), None)
            limits.pop(u(v), None)
        if t not in (26, 70):
            continue
        flag = v[0]
        extra = v[1] if t == 70 else 0
        i = 2 if t == 70 else 1
        k = u(v, i)
        i += 2
        if extra & 8:
            i = v.index(0, i) + 1
        char, m, col, name, start = (
            stage.get(k, (0, I, 1, "", len(seq)))
            if flag & 1
            else (0, I, 1, "", len(seq))
        )
        if flag & 2:
            if char != u(v, i):
                start = len(seq)
            char = u(v, i)
            i += 2
        if flag & 4:
            r = Bits(v, i)
            m = r.mat()
            i = r.pos()
        if flag & 8:
            r = Bits(v, i)
            col = r.color()
            i = r.pos()
        if flag & 16:
            i += 2
        if flag & 32:
            name = v[i:].split(b"\x00")[0].decode(errors="ignore")
            i = v.index(0, i) + 1
        if flag & 64:
            limits[k] = u(v, i)
        elif not flag & 1:
            limits.pop(k, None)
        stage[k] = (char, m, col, name, start)
    return seq


def fills(t, v, i):
    result = []
    while True:
        n = v[i]
        i += 1
        if n == 255:
            n = u(v, i)
            i += 2
        for _ in range(n):
            kind = v[i]
            i += 1
            if kind == 0:
                i += 4 if t >= 32 else 3
            elif 64 <= kind <= 67:
                bid = u(v, i)
                r = Bits(v, i + 2)
                a, b, c, d, x, y = r.mat()
                if bid != 65535:
                    result.append((bid, (a / 20, b / 20, c / 20, d / 20, x, y)))
                i = r.pos()
            else:
                return result
        if v[i]:
            return result
        r = Bits(v, i + 1)
        fill = r.get(4)
        line = r.get(4)
        while r.pos() < len(v) + 1:
            if r.get(1):
                straight = r.get(1)
                n = r.get(4) + 2
                if not straight:
                    r.p += 4 * n
                elif r.get(1):
                    r.p += 2 * n
                else:
                    r.p += 1 + n
            else:
                flags = r.get(5)
                if not flags:
                    return result
                if flags & 1:
                    n = r.get(5)
                    r.p += 2 * n
                if flags & 2:
                    r.p += fill
                if flags & 4:
                    r.p += fill
                if flags & 8:
                    r.p += line
                if flags & 16:
                    break
        i = r.pos()
        if i >= len(v):
            return result


class Flash:
    def __init__(self, path):
        self.fps, ts = read(path)
        self.shapes = {}
        self.audio = {}
        self.bits = {}
        self.clips = {}
        self.movies = {}
        self.masks = {}
        self.clipSheets = False
        self.classes = {}
        self.roots = []
        self.box = {}
        self.pixels = {}
        for t, v in ts:
            k = u(v)
            if t == 76:
                self.classes.update(symbols(v))
            if t == 14 and v[2] >> 4 == 2:
                self.audio[k] = v[9:]
            if t == 26 and v[0] & 2:
                self.roots.append(u(v, 3))
            if t == 39:
                self.clips[k] = v
            if t in [20, 21, 35, 36]:
                self.bits[k] = t, v
            if t in [2, 22, 32, 83]:
                r = Bits(v, 2)
                self.box[k] = r.rect()
                i = r.pos()
                if t == 83:
                    i += rectsize(v, i) + 1
                self.shapes[k] = fills(t, v, i)

    def clip(self, c):
        if c not in self.movies:
            self.masks[c] = []
            self.movies[c] = movie(self.clips[c], self.masks[c])
        return self.movies[c]

    def image(self, id):
        if id not in self.pixels:
            im = decode(*self.bits[id])
            box = im.getbbox()
            self.pixels[id] = (im.crop(box), box[:2]) if box else (None, None)
        return self.pixels[id]

    def scan(self, c, f, m=I, alpha=1, depth=0):
        if depth > 14 or alpha < 0.01:
            return
        if c in self.shapes:
            for bid, M in self.shapes[c]:
                self.scan(bid, 0, mult(m, M), alpha, depth + 1)
            return
        if c in self.bits:
            im, off = self.image(c)
            if im is None:
                return
            a, b, d, e, x, y = mult(m, (1, 0, 0, 1, *off))
            if max(abs(x), abs(y)) > 1800 or max(abs(a), abs(b), abs(d), abs(e)) > 18:
                return
            self.layers.append(
                (
                    c,
                    round(x, 2),
                    round(y, 2),
                    round(a, 4),
                    round(b, 4),
                    round(d, 4),
                    round(e, 4),
                    round(alpha, 3),
                )
            )
            return
        if c not in self.clips:
            return
        seq = self.clip(c)
        if not seq:
            return
        stage, sounds = seq[f % len(seq)]
        if len(seq) > 1 or f == 0:
            self.sounds.extend(sounds)
        active = []
        for (dep, limit), (ch, M, opacity, name, start) in zip(
            self.masks[c][f % len(seq)], stage
        ):
            if ch == c:
                continue
            mt = mult(m, M)
            if self.clipSheets and limit:
                region = self.marker(ch, mt)
                if region:
                    active.append((limit, region))
                continue
            offset = len(self.layers)
            if name.endswith("atm"):
                bb = self.marker(ch, mt)
                if bb:
                    self.hits.append(bb)
                if ch in self.clips and len(self.clip(ch)) > 1:
                    self.scan(ch, f % len(seq) - start, mt, alpha * opacity, depth + 1)
            elif name not in ("bdmn", "AImain", "ai", "AI"):
                self.scan(ch, f % len(seq) - start, mt, alpha * opacity, depth + 1)

            for end, region in active:
                if dep <= end:
                    self.layers[offset:] = self.crop_layers(
                        self.layers[offset:], region
                    )

    def crop_layers(self, layers, region):
        # The strip moves behind an axis-aligned clipDepth window.
        # Crop in bitmap coordinates, including negative scales, before packing.
        l, t, r, bottom = region
        for row in layers:
            k, x, y, a, b, d, e, opacity = row
            if b or d or not a or not e:
                yield row
                continue
            im, _ = self.image(k)
            x0, x1 = sorted((round((l - x) / a), round((r - x) / a)))
            y0, y1 = sorted((round((t - y) / e), round((bottom - y) / e)))
            x0, y0, x1, y1 = (
                max(0, x0),
                max(0, y0),
                min(im.width, x1),
                min(im.height, y1),
            )
            if x1 <= x0 or y1 <= y0:
                continue
            key = (k, x0, y0, x1, y1)
            if key not in self.pixels:
                cut = im.crop((x0, y0, x1, y1))
                box = cut.getbbox()
                if not box:
                    continue
                self.pixels[key] = cut.crop(box), (x0 + box[0], y0 + box[1])
            dx, dy = self.pixels[key][1]
            yield (key, round(x + dx * a, 2), round(y + dy * e, 2), a, b, d, e, opacity)

    def marker(self, c, m):
        for _ in range(5):
            if c in self.box:
                return bounds(m, *self.box[c])
            if c not in self.clips:
                return
            seq = self.clip(c)
            if not seq or not seq[0][0]:
                return
            c, M, *_ = seq[0][0][0]
            m = mult(m, M)

    def frame(self, c, f):
        self.layers = []
        self.sounds = []
        self.hits = []
        self.scan(c, f)
        return self.layers, self.hits, self.sounds


def view(f, layers, sz=(210, 150), sc=1):
    w, h = sz
    result = Image.new("RGBA", sz, (29, 41, 68, 255))
    for c, x, y, a, b, d, e, opacity in layers:
        im, _ = f.image(c)
        x += w / 2 / sc
        y += h * 0.7 / sc
        det = a * e - b * d
        if abs(det) < 1e-6:
            continue
        out = im.transform(
            sz,
            Image.Transform.AFFINE,
            tuple(
                z / det
                for z in [
                    e / sc,
                    -d / sc,
                    d * y - e * x,
                    -b / sc,
                    a / sc,
                    b * x - a * y,
                ]
            ),
        )
        if opacity != 1:
            out.putalpha(out.getchannel("A").point(lambda x: x * opacity))
        result.alpha_composite(out)
    return result


if __name__ == "__main__":
    for name in sys.argv[1:]:
        f = Flash("swfs/" + name + ".swf")
        print(name, f.roots)
        for c in f.roots:
            d = label(f.clips[c])
            print(c, f.frame(c, 0)[0][:4])
            rows = []
            for l in [
                "站立",
                "砍1",
                "招1",
                "招2",
                "招3",
                "必杀",
                "上必杀",
                "超必杀",
                "万解",
            ]:
                if l not in d:
                    continue
                start = d[l]
                end = min([i for i in d.values() if i > start] or [len(f.clip(c))])
                frames = [f.frame(c, i) for i in range(start, end)]
                print(
                    l,
                    start,
                    len(frames),
                    sum(bool(x) for x, y, z in frames),
                    sum(bool(y) for x, y, z in frames),
                    sum(len(z) for x, y, z in frames),
                    end=";",
                )
                row = Image.new("RGB", (8 * 155, 98))
                for i in range(8):
                    row.paste(
                        view(
                            f,
                            frames[min(len(frames) - 1, int(len(frames) * i / 8))][0],
                            (155, 98),
                            0.8,
                        ),
                        (i * 155, 0),
                    )
                rows.append(row)
            if not rows:
                continue
            board = Image.new("RGB", (1240, 98 * len(rows)))
            for i, r in enumerate(rows):
                board.paste(r, (0, 98 * i))
            board.save(f"candidate/{name}-{c}.png")
            print()
