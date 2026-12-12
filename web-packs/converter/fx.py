from render import *

f = Flash("orig/effect.swf")
atlas = Image.new("RGBA", (1536, 1500))
x = y = h = 0
fx = {}
for k, n in f.classes.items():
    if n not in ["XG_jump", "XG_luodi", "XG_xdash", "XG_hitfloor", "XG_rush"]:
        continue
    rows = []
    for i in range(len(f.clip(k))):
        im = Image.new("RGBA", (480, 360))
        for bid, X, Y, a, b, d, e, o in f.frame(k, i)[0]:
            src, _ = f.image(bid)
            X += 240
            Y += 180
            det = a * e - b * d
            if not det:
                continue
            sprite = src.transform(
                im.size,
                Image.Transform.AFFINE,
                tuple(z / det for z in [e, -d, d * Y - e * X, -b, a, b * X - a * Y]),
                Image.Resampling.BILINEAR,
            )
            if o != 1:
                sprite.putalpha(sprite.getchannel("A").point(lambda v: v * o))
            im.alpha_composite(sprite)
        box = im.getbbox() or (0, 0, 1, 1)
        im = im.crop(box)
        if x + im.width > 1536:
            y += h + 1
            h = x = 0
        rows.append([x, y, *im.size, box[0] - 240, box[1] - 180])
        atlas.paste(im, (x, y))
        x += im.width + 1
        h = max(h, im.height)
    fx[n] = dict(atlas="assets/arc14/fx.webp", fps=f.fps, rects=rows)
assert y + h < 1500
atlas.crop((0, 0, 1536, y + h)).save("out/fx.webp", lossless=True)
Path("out/fx.json").write_text(json.dumps(fx))
