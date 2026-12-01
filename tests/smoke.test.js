// TASK-003 browser smoke tests. Runs against the real application over HTTP in installed Google Chrome.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";
import { startServer } from "./server.js";

const root = fileURLToPath(new URL("..", import.meta.url));

let browser;
let server;
let origin;

before(async () => {
  const started = await startServer(root);
  server = started.server;
  origin = started.origin;
  browser = await chromium.launch({ channel: "chrome" });
});

after(async () => {
  await browser?.close();
  server?.closeAllConnections?.();
  server?.close();
});

async function openApp({ blockCDN = false, disableWebGL = false, reducedMotion = "no-preference" } = {}) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion });
  const page = await context.newPage();
  if (blockCDN) await page.route(/cdn\.jsdelivr\.net/, (route) => route.abort());
  if (disableWebGL) {
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
        if (typeof type === "string" && type.toLowerCase().startsWith("webgl")) return null;
        return original.call(this, type, ...rest);
      };
    });
  }
  await page.goto(origin, { waitUntil: "load" });
  return { context, page };
}

const fallbackVisible = (page) => page.locator("#runtime-fallback").isVisible();

test("renders the WebGL scene and keeps the DOM product summary usable", async () => {
  const { context, page } = await openApp();
  try {
    await page.waitForSelector("#stage canvas");
    assert.equal(await fallbackVisible(page), false, "fallback must stay hidden on a normal load");
    assert.equal(await page.locator("#stage canvas").count(), 1);
    assert.match(await page.locator("#product-title").innerText(), /Forma\s*One/);
    assert.equal(await page.locator(".product-tab").first().getAttribute("aria-pressed"), "true");
    assert.equal(await page.locator(".swatch").first().getAttribute("aria-pressed"), "true");
  } finally {
    await context.close();
  }
});

test("switches between all three products and updates copy, specs and CTA", async () => {
  const { context, page } = await openApp();
  try {
    const expected = [
      { tab: 0, title: /Forma\s*One/, category: "Series 01 · Audio", cta: "Pre-order" },
      { tab: 1, title: /Forma\s*Arc/, category: "Series 02 · Audio", cta: "Buy now" },
      { tab: 2, title: /Forma\s*Watch/, category: "Series 03 · Wearable", cta: "Pre-order" },
    ];
    for (const { tab, title, category, cta } of expected) {
      await page.locator(".product-tab").nth(tab).click();
      assert.match(await page.locator("#product-title").innerText(), title);
      assert.equal((await page.locator("#product-category").textContent()).trim(), category);
      assert.equal(await page.locator("#buy-button span").first().innerText(), cta);
      assert.equal(await page.locator(".spec").count(), 3, "specs must stay populated");
    }
    const pressed = await page.locator(".product-tab").evaluateAll((tabs) => tabs.map((tab) => tab.getAttribute("aria-pressed")));
    assert.deepEqual(pressed, ["false", "false", "true"]);
  } finally {
    await context.close();
  }
});

test("generates a product-specific mailto CTA", async () => {
  const { context, page } = await openApp();
  try {
    await page.locator(".product-tab").nth(2).click();
    const href = await page.locator("#buy-button").getAttribute("href");
    assert.match(href, /^mailto:hello@forma\.example\?subject=Order%20Forma%20Watch/);
  } finally {
    await context.close();
  }
});

test("applies each colour swatch to the active product", async () => {
  const { context, page } = await openApp();
  try {
    for (const index of [1, 2, 0]) {
      await page.locator(".swatch").nth(index).click();
      const pressed = await page.locator(".swatch").evaluateAll((swatches) => swatches.map((swatch) => swatch.getAttribute("aria-pressed")));
      assert.deepEqual(pressed, [0, 1, 2].map((i) => String(i === index)));
    }
  } finally {
    await context.close();
  }
});

test("resizes the canvas with the viewport", async () => {
  const { context, page } = await openApp();
  try {
    const before = await page.locator("#stage canvas").evaluate((canvas) => ({ w: canvas.width, h: canvas.height }));
    await page.setViewportSize({ width: 480, height: 900 });
    await page.waitForFunction(
      ([w, h]) => {
        const canvas = document.querySelector("#stage canvas");
        return canvas && canvas.width !== w && canvas.height !== h;
      },
      [before.w, before.h]
    );
    const after = await page.locator("#stage canvas").evaluate((canvas) => ({ w: canvas.width, h: canvas.height }));
    assert.ok(after.w < before.w, `width should shrink, got ${after.w} from ${before.w}`);
    assert.ok(after.h > before.h, `height should grow, got ${after.h} from ${before.h}`);
  } finally {
    await context.close();
  }
});

test("TASK-204: honours prefers-reduced-motion for auto-rotation", async () => {
  const { context, page } = await openApp({ reducedMotion: "reduce" });
  try {
    await page.waitForSelector("#stage canvas");
    const shot = () => page.locator("#stage canvas").screenshot();
    await page.waitForTimeout(300);
    const first = await shot();
    await page.waitForTimeout(500);
    const second = await shot();
    assert.ok(first.equals(second), "stage must not auto-rotate when reduced motion is requested");
  } finally {
    await context.close();
  }
});

test("TASK-001: shows an accessible fallback when WebGL is unavailable", async () => {
  const { context, page } = await openApp({ disableWebGL: true });
  try {
    await page.waitForSelector("#runtime-fallback:not([hidden])");
    assert.equal(await fallbackVisible(page), true);
    assert.equal(await page.locator("#runtime-fallback").getAttribute("role"), "alert");
    const message = await page.locator("#runtime-fallback-message").innerText();
    assert.match(message, /WebGL/i);
    assert.doesNotMatch(message, /connection/i, "a WebGL failure must not be reported as a network failure");
    assert.match(await page.locator("#product-title").innerText(), /Forma\s*One/, "DOM product information must stay readable");
  } finally {
    await context.close();
  }
});

test("TASK-001: shows actionable guidance when the CDN module cannot load", async () => {
  const { context, page } = await openApp({ blockCDN: true });
  try {
    await page.waitForSelector("#runtime-fallback:not([hidden])", { timeout: 10000 });
    assert.equal(await fallbackVisible(page), true);
    assert.equal(await page.locator("#runtime-fallback").getAttribute("role"), "alert");
    const message = await page.locator("#runtime-fallback-message").innerText();
    assert.match(message, /load|connection|reload/i);
  } finally {
    await context.close();
  }
});
