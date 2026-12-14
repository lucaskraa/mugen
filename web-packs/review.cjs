const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ args: ["--no-sandbox"] });
  try {
    const page = await browser.newPage();
    await page.route("**/game.js*", async (route) => {
      const response = await route.fetch();
      const body = (await response.text()).replace(
        "window.__game = {",
        "window.__game = {fighter,control,tick,animationFrame,drawFighter,separate,",
      );
      await route.fulfill({ response, body });
    });
    await page.goto("http://127.0.0.1:8765/");
    await page.click("#enter");
    await page.click("#sound");
    const results = await page.evaluate(async () => {
      const { fighter, control, tick, animationFrame, drawFighter, separate } =
          __game,
        dt = 1 / 60;
      const result = [];
      const context = document.createElement("canvas").getContext("2d");
      context.canvas.width = 800;
      context.canvas.height = 600;
      for (const f of [...ROSTER.fighters, ...Object.values(ROSTER.forms)]) {
        if (f.id === "ichigo_bankai") {
          for (const k of ["idle", "walk", "jump", "guard"])
            for (const [i] of f.actions[k].frames)
              if (f.rects[i][2] > 100)
                throw Error("unmasked sprite strip " + k);
          if (
            f.actions.rise.sourceFrameCount !== 20 ||
            f.actions.airSkill.sourceFrameCount !== 35
          )
            throw Error("Bankai branch mismatch");
        }
        const imgs = await Promise.all(
          [f.atlas, f.recoveredAtlas, f.motionAtlas, f.bonusAtlas].map(
            async (path) => {
              if (!path) return null;
              const img = new Image();
              img.src = path;
              await img.decode();
              return img;
            },
          ),
        );
        function pair(gap = 45) {
          const p = fighter(f, 260, 1, imgs[0]),
            q = fighter(ROSTER.fighters[0], 260 + gap, -1, null);
          p.recoveredIm = imgs[1];
          p.motionIm = imgs[2];
          p.bonusIm = imgs[3];
          return [p, q];
        }
        let [p, q] = pair(),
          frames = 0,
          failed = [],
          chain = [],
          hits = [],
          timing = [];
        for (const [anim, action] of Object.entries(f.actions)) {
          p.anim = anim;
          let t = 0;
          for (const [i, d] of action.frames) {
            p.t = t + d / 2;
            t += d;
            const box = animationFrame(p),
              [x, y, w, h] = box;
            if (p.layers)
              for (const [j] of p.layers) {
                const [sx, sy, sw, sh] = f.sprites[j];
                if (
                  sx < 0 ||
                  sy < 0 ||
                  sx + sw > p.frameImage.naturalWidth ||
                  sy + sh > p.frameImage.naturalHeight
                )
                  throw Error("bad layer " + j);
              }
            if (
              box !== f.rects[i] ||
              x < 0 ||
              y < 0 ||
              w <= 0 ||
              h <= 0 ||
              (!p.layers &&
                (x + w > p.frameImage.naturalWidth ||
                  y + h > p.frameImage.naturalHeight))
            )
              throw Error(f.id + " " + anim + " invalid frame " + i);
            context.clearRect(0, 0, 800, 600);
            drawFighter(p, context);
            frames += Math.round(d * f.sourceFPS);
          }
        }
        for (const attack of ["j", "u", "i"])
          for (const variant of [0, 1, -1]) {
            const ranged =
              (f.id === "gon" && attack === "u" && variant === 1) ||
              (f.id === "aizen" && attack === "i" && variant === 0);
            [p, q] = pair(ranged ? 210 : 45);
            control(p, { attack, variant }, dt);
            if (!p.lock) throw Error(f.id + " rejected " + attack + variant);
            for (let i = 0; i < 1800 && p.lock; i++) {
              tick(p, q, dt);
              tick(q, p, dt);
            }
            if (p.lock || q.hp === 1000) failed.push(attack + variant);
          }
        for (const dir of [1, -1]) {
          for (const attack of ["j", "u", "i"]) {
            [p, q] = pair();
            p.x = dir > 0 ? 42 : 758;
            p.dir = dir;
            q.x = dir > 0 ? 758 : 42;
            q.dir = -dir;
            control(p, { attack }, dt);
            for (let t = 0; t < 1800 && (p.lock || p.shots.length); t++) {
              tick(p, q, dt);
              tick(q, p, dt);
            }
            const crosses =
              (attack === "u" && f.id === "goku") ||
              (attack === "i" &&
                [
                  "ay",
                  "bakugo",
                  "cell_perfect",
                  "cooler_4th",
                  "goku_ssj",
                  "byakuya_bankai",
                ].includes(f.id));
            if (p.lock || p.shots.length || q.hp < 1000 !== crosses)
              failed.push("distant " + dir + attack);
          }
        }
        for (const dir of [1, -1]) {
          for (const attack of ["j", "u", "i"]) {
            [p, q] = pair();
            p.dir = dir;
            q.dir = -dir;
            q.x = p.x + dir * 45;
            p.y -= 28;
            p.vy = -120;
            control(p, { attack }, dt);
            if (!p.lock) failed.push("air " + attack);
            for (let t = 0; t < 1800 && (p.lock || p.y < 535); t++) {
              tick(p, q, dt);
              tick(q, p, dt);
            }
            if (p.lock || p.y !== 535) failed.push("stuck " + attack);
          }
        }
        [p, q] = pair();
        // Test at true pushbox contact from both sides. Some high moves
        // pass over Chopper and must not be made to hit by proximity.
        for (const target of ROSTER.fighters.filter((t) =>
          ["chopper", "goku", "crocodile"].includes(t.id),
        )) {
          for (const dir of [-1, 1]) {
            for (const attack of ["j", "u", "i"]) {
              for (const variant of [-1, 0, 1]) {
                const a = fighter(f, 400, dir, imgs[0]);
                const b = fighter(target, 400 + dir, -dir, null);
                separate(a, b);
                if ((b.x - a.x) * dir <= 1) throw Error("pushbox crossing");
                control(a, { attack, variant }, dt);
                if (!a.lock) throw Error("missing variant " + f.id);
                for (let i = 0; i < 1800 && a.lock; i++) {
                  tick(a, b, dt);
                  tick(b, a, dt);
                }
                // At contact the active poses (indices 52–59) of this
                // overhead sweep contain only transparent pixels over
                // the short target. Assert the atlas evidence separately.
                const overhead =
                  f.id === "crocodile" &&
                  target.id === "chopper" &&
                  attack + variant === "j-1";
                if (overhead) {
                  for (const [ix] of f.actions.downAttack.frames.slice(3)) {
                    const [sx, sy, w, h, x, y] = f.rects[ix];
                    context.clearRect(0, 0, 800, 600);
                    context.drawImage(
                      imgs[0],
                      sx,
                      sy,
                      w,
                      h,
                      100 + x,
                      100 + y - f.foot,
                      w,
                      h,
                    );
                    const data = context.getImageData(111, 65, 22, 35).data;
                    if (data.some((v, i) => i % 4 === 3 && v > 0))
                      throw Error("Recheck overhead contact");
                  }
                }
                const high =
                  overhead ||
                  (f.id === "aizen" && attack + variant === "i0") ||
                  (f.id === "gon" &&
                    (attack + variant === "u1" ||
                      (target.id === "chopper" &&
                        ["u0", "i1"].includes(attack + variant)))) ||
                  (f.id === "chiyo" &&
                    target.id === "chopper" &&
                    attack + variant === "u0") ||
                  (f.id === "camus" &&
                    target.id === "chopper" &&
                    attack + variant === "j1") ||
                  (f.id === "ichigo" &&
                    target.id === "chopper" &&
                    ["u-1", "i1"].includes(attack + variant));
                if (a.lock || (b.hp === 1000) !== high)
                  failed.push(
                    "contact " + target.id + " " + dir + " " + attack + variant,
                  );
              }
            }
          }
        }
        let prev = "";
        const length = Object.keys(f.actions).filter(
          (k) =>
            /^attack[2-6]?$/.test(k) &&
            new Set(f.actions[k].frames.map((x) => x[0])).size > 1,
        ).length;
        for (let i = 0; i < 180; i++) {
          control(
            p,
            i % 6 === 0 && chain.length < length
              ? { attack: "j", variant: 0 }
              : {},
            dt,
          );
          if (p.attackKey && p.attackKey !== prev) {
            chain.push(p.attackKey);
            timing.push(i);
            prev = p.attackKey;
          }
          const hp = q.hp;
          tick(p, q, dt);
          tick(q, p, dt);
          if (q.hp < hp) hits.push(p.anim);
          if (chain.length === length && !p.lock) break;
        }
        [p, q] = pair(400);
        control(p, { dash: 1 }, dt);
        for (let i = 0; i < 16; i++) {
          control(p, i === 4 ? { attack: "j" } : {}, dt);
          tick(p, q, dt);
        }
        if (p.x < 460 || p.attackKey !== "attack")
          throw Error(f.id + " dash delay");
        result.push({
          id: f.id,
          frames,
          failed,
          chain: chain.length,
          length,
          hits: [...new Set(hits)].length,
          timing,
        });
      }
      return result;
    });
    for (const r of results)
      console.log(
        r.id,
        r.frames,
        r.failed.join(","),
        r.chain,
        r.length,
        r.hits,
        r.timing.join(","),
      );
    assert.ok(
      results.every(
        (r) => r.length === r.chain && r.hits === r.chain && !r.failed.length,
      ),
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
