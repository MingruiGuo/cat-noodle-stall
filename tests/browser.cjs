const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
    headless: true,
    args: ["--no-sandbox"],
  });
  const page = await browser.newPage({
    viewport: { width: 1440, height: 1120 },
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.clock.install();
  await page.goto("http://localhost:3000");
  const rect = await page.locator("canvas").boundingBox();
  async function drag(a, b) {
    const p = ([x, y]) => [
      rect.x + (x / 960) * rect.width,
      rect.y + (y / 600) * rect.height,
    ];
    await page.mouse.move(...p(a));
    await page.mouse.down();
    await page.mouse.move(...p(b), { steps: 8 });
    await page.mouse.up();
  }
  const pot = [318, 390],
    bowl = [520, 465],
    customer = [470, 220],
    trash = [710, 545];
  await drag([110, 350], pot);
  await drag(pot, bowl);
  assert.match(await page.locator("#message").innerText(), /Still raw/);
  // 在设置停留20秒，锅里的面仍未熟，验证弹窗真正暂停火候。
  await page.click("#settingsButton");
  await page.clock.runFor(20000);
  await page.locator("#settings .primary").click();
  await drag(pot, bowl);
  assert.match(await page.locator("#message").innerText(), /Still raw/);
  await page.clock.runFor(10500);
  await drag(pot, bowl);
  assert.match(await page.locator("#message").innerText(), /Noodles lifted/);
  await drag(bowl, customer);
  assert.match(await page.locator("#speech").innerText(), /I ordered/);
  await drag([849, 417], bowl);
  await drag(bowl, customer);
  assert.equal(await page.locator("#served").innerText(), "1");
  assert.equal(await page.locator("#coins").innerText(), "30");
  await page.clock.runFor(4200);
  assert.equal(await page.locator("#orderTitle").innerText(), "Rice noodles");
  await drag([110, 410], pot);
  await page.clock.runFor(16000);
  await drag(pot, bowl);
  assert.match(await page.locator("#message").innerText(), /Overcooked/);
  await drag(pot, trash);
  await drag([110, 410], pot);
  await page.clock.runFor(10500);
  await drag(pot, bowl);
  await drag([847, 355], [703, 400]);
  await page.clock.runFor(5500);
  await drag([703, 400], bowl);
  await drag([849, 474], bowl);
  await drag(bowl, customer);
  assert.equal(await page.locator("#served").innerText(), "2");
  assert.equal(await page.locator("#coins").innerText(), "65");
  await page.click("#shopButton");
  await page.click('[data-item="plant"]');
  assert.equal(await page.locator("#coins").innerText(), "5");
  assert.equal(await page.locator('[data-item="plant"]').isDisabled(), true);
  await page.locator("#shop .close").click();
  await page.reload();
  assert.equal(await page.locator("#served").innerText(), "2");
  assert.equal(await page.locator("#coins").innerText(), "5");
  await page.click("#settingsButton");
  await page.selectOption("#difficulty", "busy");
  await page.locator("#settings .primary").click();
  await page.reload();
  assert.match(await page.locator("#modeLabel").innerText(), /50/);
  await page.click("#pauseButton");
  await page.clock.runFor(55000);
  assert.doesNotMatch(await page.locator("#speech").innerText(), /last bus/);
  await page.click("#pauseButton");
  await page.clock.runFor(51000);
  assert.match(await page.locator("#speech").innerText(), /last bus/);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.click("#settingsButton");
  assert.ok(await page.locator("#settings").isVisible());
  await page.locator("#settings .close").click();
  await page.screenshot({ path: "artifacts/mobile.png", fullPage: true });
  assert.deepEqual(errors, []);
  console.log(
    "PASS: dragging, raw/ready/burnt noodles, fried egg, exact orders, pause, dialogs, coins, shop, saved progress, difficulty, timeout, mobile settings; no page errors.",
  );
  await browser.close();
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
