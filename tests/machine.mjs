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
  await check("CAT");
  await page.tap("#step");
  await page.waitForTimeout(800);
  await page.screenshot({ path: "test-results/tick.png" });
  await page.waitForFunction(
    () => document.querySelector("#machine").dataset.word === "",
    null,
    { timeout: 6000 },
  );
  assert.equal(await machine.getAttribute("data-letters"), "PATRES");
  await page.keyboard.type("PAT");
  await check("PAT");
  await page.keyboard.press("Enter");
  await check("");
  assert.equal(await machine.getAttribute("data-running"), "true");
  await page.tap("#reset");
  await check("CAT");
  await page.tap("#sound");
  const rect = await page.locator("canvas").boundingBox();
  const tap = (x, y) =>
    page.touchscreen.tap(
      rect.x + (rect.width * x) / 1000,
      rect.y + (rect.height * y) / 1640,
    );
  await tap(262, 739);
  await check("CATS");
  await page.keyboard.press("Backspace");
  await check("CAT");
  await tap(500, 1480);
  await check("");
  await page.waitForFunction(
    () => document.querySelector("#machine").dataset.letters === "PATRES",
    null,
    { timeout: 14000 },
  );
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
