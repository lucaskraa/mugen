const { chromium } = require("playwright"),
  assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({ args: ["--no-sandbox"] });
  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 720 },
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.setDefaultTimeout(6500);
    await page.goto(process.env.ARCADE_URL || "http://127.0.0.1:8765/");
    await page.click("#tournament");
    for (const count of [8, 16, 32, 4]) {
      await page.selectOption("#count", String(count));
      assert.equal(await page.locator("#entries label").count(), count);
    }
    await page.locator("#entries input").first().fill("Lucas");
    await page.click("#ordered");
    for (let i = 0; i < 6; i++) {
      await page.click("#playMatch");
      await page.waitForFunction(
        () => __game.players.length === 2 && __game.mode === "local",
      );
      assert.equal(await page.evaluate(() => __game.players[0].wins), i % 2);
      // Place the last exchange at point blank and finish via a real attack.
      await page.evaluate(() => {
        const [a, b] = __game.players;
        a.x = 300;
        b.x = 345;
        b.hp = 1;
      });
      await page.keyboard.press("j");
      await page.waitForFunction(() => __game.over === 1);
      await page.click("#reset");
      await page.waitForSelector("#cup[open]");
      if (i === 0) {
        await page.reload();
        await page.click("#tournament");
        assert.match(await page.textContent("#matchList"), /Lucas  1 × 0/);
      }
    }
    assert.match(await page.textContent("#phase"), /Campeão.*Lucas/);
    await page.click("#newCup");
    await page.selectOption("#best", "5");
    await page.selectOption("#count", "32");
    await page.click("#shuffle");
    assert.equal(await page.locator("#matchList li").count(), 16);
    assert.match(await page.textContent("#playMatch"), /5/);
    assert.deepEqual(errors, []);
    console.log(
      "PASS bracket sizes, MD3 through final, resume, knockout, MD5 draw",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
