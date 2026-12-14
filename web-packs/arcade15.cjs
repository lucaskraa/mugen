const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const url = process.env.ARCADE_URL || "http://127.0.0.1:8765/";
(async () => {
  const browser = await chromium.launch({ args: ["--no-sandbox"] });
  const errors = [];
  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 720 },
    });
    page.setDefaultTimeout(10000);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    const capture = async (name) => {
      if (process.env.CAPTURE)
        await page.screenshot({
          path: process.env.CAPTURE + "/" + name + ".png",
        });
    };
    await page.goto(url);
    await page.waitForTimeout(500);
    await capture("menu");
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    assert.equal(await page.inputValue("#mode"), "watch");
    await page.waitForTimeout(500);
    await capture("roda");
    await page.click("#fav0");
    await page.click("#favs");
    assert.equal(await page.locator(".fighter:visible").count(), 1);
    await page.click("#favs");
    await page.click("#grid");
    await page.click("#rules");
    await page.selectOption("#level", "4");
    await page.selectOption("#ai0", "1");
    await page.selectOption("#ai1", "6");
    await page.click("#settings form button");
    await page.selectOption("#rounds", "3");
    await page.selectOption("#limit", "30");
    const start = async (id = "#start") => {
      await page.click(id);
      await page.waitForFunction(
        () =>
          __game.players.length === 2 &&
          document.querySelector("#matchIntro").hidden &&
          !__game.over,
      );
    };
    await start();
    assert.equal(await page.locator(".touch").isVisible(), false);
    await page.waitForFunction(() =>
      __game.players.every((p) => p.brain?.decisions >= 2),
    );
    await page.click("#pause");
    const t = await page.evaluate(() => __game.clock);
    assert.ok(t <= 30 && t > 0);
    await page.waitForTimeout(250);
    assert.equal(await page.evaluate(() => __game.clock), t);
    await page.click("#pause");
    await page.waitForFunction(() => __game.players.some((p) => p.hp < 1000));
    await capture("cpu");
    await page.waitForFunction(() => __game.over, null, { timeout: 65000 });
    const first = await page.evaluate(() => ({
      hp: __game.players.map((p) => p.hp),
      over: __game.over,
      independent: __game.players[0].brain !== __game.players[1].brain,
      clock: __game.clock,
    }));
    assert.ok(first.independent && (first.hp.includes(0) || first.clock === 0));
    await capture("resultado");
    console.log("CPU vs CPU sem entradas de combate", first);
    await start("#forward");
    assert.equal(
      await page.evaluate(() => __game.players.reduce((n, p) => n + p.wins, 0)),
      first.over === 3 ? 0 : 1,
    );
    await page.click("#back");
    await page.selectOption("#mode", "team");
    await page.selectOption("#teamSize", "3");
    await page.selectOption("#rounds", "1");
    await start();
    assert.equal(await page.evaluate(() => __game.teams[0].bench.length), 2);
    await page.keyboard.press("o");
    await page.waitForFunction(() => __game.teams[0].cool > 0);
    await page.waitForFunction(() => !__game.teams[0].guest);
    const original = await page.evaluate(() => __game.players[0].f.id);
    for (
      let i = 0;
      i < 15 &&
      (await page.evaluate(() => __game.players[0].f.id)) === original;
      i++
    ) {
      await page.keyboard.press("e");
      await page.waitForTimeout(120);
    }
    assert.notEqual(
      await page.evaluate(() => __game.players[0].f.id),
      original,
    );
    const end = async (side = 1) =>
      page.evaluate((side) => {
        for (const p of __game.players) {
          p.lock = 0;
          p.attackKey = null;
          p.transforming = false;
        }
        __game.players[side].hp = 0;
      }, side);
    for (const remain of [1, 0]) {
      await end();
      await page.waitForFunction(
        (r) => __game.teams[1].bench.length === r,
        remain,
      );
      assert.equal(await page.evaluate(() => __game.over), 0);
    }
    await end();
    await page.waitForFunction(() => __game.over === 1);
    console.log("PASS 3x3, apoio, troca e eliminação de todas as reservas");
    await page.click("#back");
    await page.selectOption("#mode", "arcade");
    await start();
    await end();
    await page.waitForFunction(() => __game.over === 1);
    await page.reload();
    await page.click("#arcade");
    await start("#extras button");
    assert.ok((await page.textContent("#status")).includes("2/5"));
    for (let i = 1; i < 5; i++) {
      await end();
      await page.waitForFunction(() => __game.over === 1);
      if (i < 4) await start("#forward");
    }
    assert.match(await page.textContent("#summary"), /completo/);
    await page.click("#back");
    await page.selectOption("#mode", "survival");
    await page.selectOption("#heal", "200");
    await start();
    await page.evaluate(() => (__game.players[0].hp = 500));
    await end();
    await page.waitForFunction(() => __game.over === 1);
    await start("#forward");
    assert.equal(await page.evaluate(() => __game.players[0].hp), 700);
    await page.click("#back");
    console.log(
      "PASS progressão com nocautes simulados, retomada do Arcade e cura",
    );
    await page.selectOption("#mode", "training");
    await page.click("#rules");
    await page.click("#bind");
    await page.click("#keyList tr:nth-child(6) button");
    await page.keyboard.press("z");
    await page.click("#bindings form button");
    await page.click("#settings form button");
    await start();
    await page.selectOption("#dummy", "record");
    await page.keyboard.press("z");
    await page.waitForFunction(() => __game.players[0].attackKey === "attack");
    await page.selectOption("#dummy", "loop");
    await page.waitForFunction(() => __game.players[1].attackKey === "attack");
    await page.click("#back");
    await page.click("#home");
    assert.deepEqual(errors, []);
    console.log("PASS remapeamento, gravação, repetição e volta ao menu");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
