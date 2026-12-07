const { chromium } = require("playwright");
const assert = require("node:assert/strict");
(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: 1280, height: 1000 },
    });
    await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
    await page.clock.pauseAt(new Date("2026-01-01T00:01:00Z"));
    await page.goto("http://localhost:3000");
    const r = await page.locator("canvas").boundingBox();
    const point = ([x, y]) => [
      r.x + (x / 960) * r.width,
      r.y + (y / 600) * r.height,
    ];
    async function pick(p) {
      await page.mouse.move(...point(p));
      await page.mouse.down();
    }
    async function release(p) {
      await page.mouse.move(...point(p), { steps: 5 });
      await page.mouse.up();
    }
    await pick([100, 350]);
    await release([318, 380]);
    await page.clock.fastForward(14000);
    await pick([318, 380]);
    // 在熟面离锅后慢慢移动三秒，不应继续被炉火Overcooked。
    await page.mouse.move(...point([450, 400]));
    await page.clock.fastForward(3000);
    await release([520, 455]);
    assert.match(await page.locator("#message").innerText(), /Noodles lifted/);
    // Fried egg也遵守离火规则。
    await pick([850, 355]);
    await release([705, 400]);
    await page.clock.fastForward(8000);
    await pick([705, 400]);
    await page.clock.fastForward(3000);
    await release([520, 455]);
    assert.match(await page.locator("#message").innerText(), /Added Fried egg/);
    await pick([520, 455]);
    await release([710, 545]);

    // 拖空会放回锅里并恢复加热，不可借此永远保鲜。
    await pick([100, 350]);
    await release([318, 380]);
    await page.clock.fastForward(14000);
    await pick([318, 380]);
    await page.clock.fastForward(3000);
    await release([210, 550]);
    assert.match(
      await page.locator("#message").innerText(),
      /back where it was/,
    );
    await page.clock.fastForward(2000);
    await pick([318, 380]);
    await release([520, 455]);
    assert.match(await page.locator("#message").innerText(), /Overcooked/);
    await pick([318, 380]);
    await release([710, 545]);

    // 生面拿在手里不会变熟，放回后才继续煮。
    await pick([100, 350]);
    await release([318, 380]);
    await pick([318, 380]);
    await page.clock.fastForward(12000);
    await release([520, 455]);
    assert.match(await page.locator("#message").innerText(), /Still raw/);
    await page.clock.fastForward(11000);
    await pick([318, 380]);
    await release([520, 455]);
    assert.match(await page.locator("#message").innerText(), /Noodles lifted/);
    console.log(
      "PASS: slow noodle and egg drags, missed-drop reheating, burnt rejection, raw food stays raw while held.",
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
