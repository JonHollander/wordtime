import { chromium } from "playwright";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
const browser = await chromium.launch({
  executablePath:
    process.env.CHROME ||
    (existsSync("/usr/bin/chromium") ? "/usr/bin/chromium" : undefined),
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({
  viewport: { width: 440, height: 790 },
  hasTouch: true,
});
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const url = process.env.URL || "http://localhost:5173";
if (url.endsWith("/wordtime.html")) {
  await page.route("**/*", (route) =>
    route.request().url() === url ? route.continue() : route.abort(),
  );
}
try {
  await page.goto(url);
  await page.waitForSelector("canvas", { timeout: 15000 });
  const machine = page.locator("#machine");
  const check = async (word) =>
    assert.equal(await machine.getAttribute("data-word"), word);
  await page.waitForTimeout(400);
  await page.screenshot({ path: "test-results/start.png" });
  await check("");
  const rect = await page.locator("canvas").boundingBox();
  const tap = (x, y) =>
    page.touchscreen.tap(
      rect.x + (rect.width * x) / 1000,
      rect.y + (rect.height * y) / 1640,
    );
  await tap(262, 465);
  await tap(500, 328);
  await tap(737, 465);
  await check("CAT");
  await tap(500, 1490);
  await check("");
  assert.equal(await machine.getAttribute("data-score"), "5");
  await page.keyboard.type("cat");
  await page.keyboard.press("Enter");
  assert.match(await page.locator("#status").textContent(), /6 ticks/);
  await page.keyboard.press("Backspace");
  await check("CA");
  await page.waitForFunction(
    () => document.querySelector("#machine").dataset.letters === "PATRES",
    null,
    { timeout: 22000 },
  );
  // Let the exchange finish and wait past the old 1.5-second cutoff.
  await page.waitForTimeout(2100);
  await check("CA");
  await page.keyboard.type("pe");
  await page.keyboard.press("Enter");
  await check("");
  assert.equal(await machine.getAttribute("data-score"), "37");
  await page.screenshot({ path: "test-results/overdrive.png" });
  await page.tap("#help");
  await page.waitForTimeout(900);
  await page.tap("#resume");
  await page.keyboard.type("AAA");
  await page.keyboard.press("Enter");
  await check("AAA");
  assert.equal(await machine.getAttribute("data-score"), "37");
  await page.tap("#help");
  await page.tap("#replay");
  await page.waitForFunction(
    () => document.querySelector("#machine").dataset.score === "0",
  );
  await check("");
  await page.keyboard.type("CAT");
  await page.keyboard.press("Enter");
  await page.keyboard.type("C");
  await page.waitForFunction(
    () => document.querySelector("#machine").dataset.word === "",
    null,
    { timeout: 26000 },
  );
  assert.equal(await machine.getAttribute("data-steam"), "92");
  if (process.env.FULL) {
    await page.waitForSelector("#results:visible", { timeout: 165000 });
    assert.equal(await page.locator("#resume").isVisible(), false);
    await page.screenshot({ path: "test-results/end.png" });
    await page.tap("#replay");
    await page.waitForFunction(
      () => document.querySelector("#machine").dataset.score === "0",
    );
    assert.equal(await machine.getAttribute("data-steam"), "100");
  }
  await page.setViewportSize({ width: 1280, height: 720 });
  assert.ok(
    await page.evaluate(
      () =>
        document.querySelector("nav").getBoundingClientRect().bottom <=
        innerHeight + 1,
    ),
  );
  assert.deepEqual(errors, []);
  console.log(
    "Stamp, correction, fire, tick, grace, reset and auto cycle passed.",
  );
} finally {
  await browser.close();
}
