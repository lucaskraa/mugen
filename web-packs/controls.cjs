const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ args: ["--no-sandbox"] });
  try {
    const page = await browser.newPage({
        viewport: { width: 800, height: 360 },
        isMobile: true,
        hasTouch: true,
      }),
      errors = [];
    page.setDefaultTimeout(6000);
    page.on("pageerror", (e) => errors.push(e.message));
    const root = process.env.ARCADE_URL || "http://127.0.0.1:8765/";
    await page.goto(root);
    await page.tap("#train");
    await page.selectOption("#series", "Bleach");
    assert.equal(await page.locator(".fighter:visible").count(), 5);
    await page.selectOption("#series", "");
    await page.tap("#mix");
    await page.fill("#voice", "27");
    await page.setInputFiles(
      "#songs",
      require("node:path").join(
        __dirname,
        "../assets/ready-audio/music/menu-loop.ogg",
      ),
    );
    await page.waitForFunction(
      () => document.querySelector("#score").value === "local",
    );
    await page.tap("#mixer form button");
    await page.tap("#start");
    await page.waitForSelector("#practice");
    await page.tap("#adjust");
    assert.equal(await page.locator(".joystick,#stick").count(), 0);
    await page.fill("#alpha", "70");
    await page.tap("#moveKeys");
    const button = page.locator('[data-key="j"]');
    const pos = await button.boundingBox();
    await page.mouse.move(pos.x + 22, pos.y + 22);
    await page.mouse.down();
    await page.mouse.move(pos.x - 48, pos.y + 22, { steps: 5 });
    await page.mouse.up();
    await page.tap("#saveKeys");
    await page.reload();
    await page.tap("#train");
    await page.tap("#start");
    await page.waitForSelector(".dpad");
    assert.ok(await page.locator("#transform").isHidden());
    assert.equal(await page.inputValue("#voice"), "27");
    assert.equal(await page.inputValue("#alpha"), "70");
    assert.ok(
      Math.abs((await button.boundingBox()).x - pos.x + 70) < 1,
      "drag persistence",
    );
    await page.tap("#adjust");
    await page.tap("#defaults");
    await page.tap("#settings form button");
    await page.waitForFunction(
      () => document.querySelector("#pause").textContent === "Pausa",
    );
    await page.check("#freeze");
    await page.check("#boxes");
    await page.tap('[data-key="j"]');
    await page.tap("#step");
    await page.waitForFunction(() => __game.players[0].attackKey === "attack");
    await page.waitForTimeout(100);
    assert.ok(
      Math.abs((await page.evaluate(() => __game.players[0].t)) - 1 / 60) <
        1e-6,
    );
    await page.uncheck("#freeze");
    await page.selectOption("#dummy", "guard");
    await page.waitForFunction(() => __game.players[1].guard);
    await page.waitForFunction(() => !__game.players[0].lock);
    const cdp = await page.context().newCDPSession(page);
    const touch = (type, touchPoints) =>
      cdp.send("Input.dispatchTouchEvent", { type, touchPoints });
    const point = async (key, id) => {
      const b = await page.locator('[data-key="' + key + '"]').boundingBox();
      return { id, x: b.x + b.width / 2, y: b.y + b.height / 2 };
    };
    const right = await point("d", 1),
      up = await point("w", 3),
      special = await point("u", 2);
    await touch("touchStart", [right]);
    await page.waitForFunction(() => __game.players[0].x > 235);
    await touch("touchStart", [right, up]);
    await touch("touchStart", [right, up, special]);
    await page.waitForFunction(() => __game.players[0].attackKey === "upSkill");
    await touch("touchCancel", []);
    await page.waitForFunction(() => !document.querySelector(".held"));
    for (const [width, height] of [
      [320, 640],
      [360, 740],
      [360, 800],
      [412, 915],
      [844, 390],
      [915, 412],
      [390, 844],
      [640, 360],
      [800, 360],
      [1280, 720],
      [1920, 1080],
    ]) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(100);
      const missed = await page.evaluate(() =>
        [
          ...document.querySelectorAll(
            "#battle [data-key],#practice select,#practice button,#battle .bar button",
          ),
        ]
          .filter((b) => {
            if (!b.getClientRects().length) return false;
            const r = b.getBoundingClientRect();
            return (
              r.left < 0 ||
              r.top < 0 ||
              r.right > innerWidth ||
              r.bottom > innerHeight ||
              !b.contains(
                document.elementFromPoint(
                  r.left + r.width / 2,
                  r.top + r.height / 2,
                ),
              )
            );
          })
          .map((b) => b.id || b.dataset.key || b.textContent),
      );
      assert.deepEqual(missed, [], width + "x" + height + " " + missed);
    }
    assert.deepEqual(errors, []);
    console.log(
      "PASS local music, series, control editor, frame step, auto guard, diagonal special, cancel and 11 viewports",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
