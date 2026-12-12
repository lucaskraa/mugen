const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const b = await chromium.launch({ args: ["--no-sandbox"] });
  try {
    const errors = [],
      url = process.env.ARCADE_URL || "http://127.0.0.1:8765/";
    const snapshot = async (p, label) => {
      if (process.env.CAPTURE)
        await p.screenshot({
          path: process.env.CAPTURE + "/" + label + ".png",
        });
    };
    async function open(touch) {
      const p = await b.newPage({
        viewport: touch
          ? { width: 640, height: 360 }
          : { width: 1280, height: 720 },
        isMobile: touch,
        hasTouch: touch,
      });
      p.setDefaultTimeout(15000);
      p.on("pageerror", (e) => errors.push(e.message));
      await p.goto(url, { waitUntil: "domcontentloaded" });
      await p.click("#vs");
      return p;
    }
    async function start(p, id, alt) {
      await p.click("#p1slot");
      const i = await p.evaluate(
        (id) => ROSTER.fighters.findIndex((f) => f.id === id),
        id,
      );
      assert.ok(i >= 0);
      await p.locator(".fighter").nth(i).click();
      if (alt) await p.selectOption("#form0", alt);
      await p.click("#p2slot");
      await p.locator(".fighter").first().click();
      await p.click("#start");
      await p.waitForFunction(
        (id) => __game.players[0]?.f.id === id && __game.mode === "local",
        alt || id,
      );
      await p.waitForSelector("#arena");
    }
    const phone = await open(true);
    const forms = await phone.evaluate(() =>
      ROSTER.fighters.filter((f) => f.nextForm).map((f) => [f.id, f.nextForm]),
    );
    assert.equal(forms.length, 5);
    for (const [base, next] of forms) {
      await start(phone, base);
      const before = await phone.evaluate(() => {
        let { x, y, dir, hp, energy } = __game.players[0];
        return [x, y, dir, hp, energy];
      });
      await snapshot(phone, base + "-start");
      await phone.tap("#transform");
      await phone.waitForFunction(() => __game.players[0].transforming);
      await snapshot(phone, base + "-transform");
      await phone.waitForFunction((id) => __game.players[0].f.id === id, next);
      assert.deepEqual(
        await phone.evaluate(() => {
          let { x, y, dir, hp, energy } = __game.players[0];
          return [x, y, dir, hp, energy];
        }),
        before,
      );
      assert.ok(await phone.isHidden("#transform"));
      await snapshot(phone, next);
      await phone.tap('[data-key="shift"]');
      await phone.waitForFunction(() => __game.players[0].x > 300);
      await phone.waitForFunction(() => !__game.players[0].dashTime);
      await phone.keyboard.down("d");
      await phone.waitForFunction(
        () => __game.players[1].x - __game.players[0].x < 55,
      );
      await phone.keyboard.up("d");
      await phone.tap('[data-key="j"]');
      await phone.waitForFunction(() => __game.players[1].hp < 1000);
      console.log("PASS", base, next, "transform and contact");
      await phone.click("#back");
    }
    await start(phone, "vegeta", "vegeta_ssj");
    assert.ok(await phone.isHidden("#transform"));
    await phone.close();
    const pc = await open(false);
    await start(pc, "goku");
    assert.ok(await pc.locator(".touch").first().isHidden());
    await pc.keyboard.press("u");
    await pc.waitForFunction(() =>
      __game.players[0].shots.some((s) => !s.burst),
    );
    assert.equal(await pc.evaluate(() => __game.players[1].hp), 1000);
    await snapshot(pc, "volley");
    await pc.waitForFunction(() => __game.players[1].hp < 1000);
    await pc.waitForFunction(() => !__game.players[0].lock);
    await pc.keyboard.press("i");
    await pc.waitForFunction(
      () => __game.players[0].attackKey === "super" && __game.players[0].hit,
    );
    await snapshot(pc, "beam");
    await pc.waitForFunction(() => !__game.players[0].lock);
    await pc.keyboard.press("t");
    await pc.waitForFunction(() => __game.players[0].f.id === "goku_ssj");
    await snapshot(pc, "ssj");
    for (let i = 0; i < 28; i++) {
      if (await pc.evaluate(() => !!__game.over)) break;
      await pc.keyboard.down("d");
      await pc.waitForFunction(
        () => __game.over || __game.players[1].x - __game.players[0].x < 56,
      );
      await pc.keyboard.up("d");
      for (let j = 0; j < 9; j++) {
        await pc.keyboard.press("j");
        await pc.waitForTimeout(110);
      }
      await pc.waitForFunction(() => __game.over || !__game.players[0].lock);
    }
    assert.deepEqual(
      await pc.evaluate(() => [__game.over, __game.players[1].hp]),
      [1, 0],
    );
    await pc.waitForTimeout(500);
    await snapshot(pc, "win");
    console.log(
      "PASS normal inputs, projectiles, super, transformation, combos and KO",
    );
    assert.deepEqual(errors, []);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
