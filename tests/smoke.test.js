// TASK-003 browser smoke tests. Runs against the real application over HTTP in installed Google Chrome.
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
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
    const fov = await page.locator("#stage canvas").evaluate(() => window.__forma.camera.fov);
    assert.ok(fov > 34, `narrow viewports must widen the FOV to keep the product in frame, got ${fov}`);
    assert.ok(after.w < before.w, `width should shrink, got ${after.w} from ${before.w}`);
    assert.ok(after.h > before.h, `height should grow, got ${after.h} from ${before.h}`);
  } finally {
    await context.close();
  }
});

test("TASK-201: eases the camera target over ~350ms and stays responsive", async () => {
  const { context, page } = await openApp();
  try {
    await page.waitForSelector("#stage canvas");
    await page.waitForTimeout(400);
    const samples = await page.evaluate(
      () =>
        new Promise((resolve) => {
          document.querySelector('[data-product="headphones"]').click();
          const t0 = performance.now();
          const out = [];
          const tick = () => {
            out.push([performance.now() - t0, window.__forma.controls.target.y]);
            if (performance.now() - t0 < 700) requestAnimationFrame(tick);
            else resolve(out);
          };
          requestAnimationFrame(tick);
        })
    );
    const ys = samples.map(([, y]) => y);
    assert.ok(
      ys.some((y) => y > 1.155 && y < 1.445),
      `expected intermediate frames, got ${ys.slice(0, 4).map((y) => y.toFixed(3))}`
    );
    ys.forEach((y, i) => {
      if (i > 0) assert.ok(y >= ys[i - 1] - 1e-6, "target must move monotonically toward the product");
    });
    assert.ok(Math.abs(ys.at(-1) - 1.45) < 0.01, `final target should be 1.45, got ${ys.at(-1)}`);
    const settle = samples.find(([, y]) => Math.abs(y - 1.45) < 0.01)[0];
    assert.ok(settle > 150 && settle < 900, `tween should settle near 350ms, took ${settle.toFixed(0)}ms`);
  } finally {
    await context.close();
  }
});

test("TASK-202: downloads a non-blank PNG of the active view", async () => {
  const { context, page } = await openApp();
  try {
    await page.waitForSelector("#stage canvas");
    await page.locator(".product-tab").nth(1).click();
    await page.locator(".swatch").nth(1).click();
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      page.locator("#export-button").click(),
    ]);
    assert.equal(download.suggestedFilename(), "forma-headphones-slate.png");
    const bytes = await readFile(await download.path());
    assert.ok(bytes.length > 5000, `PNG looks blank, only ${bytes.length} bytes`);
    const canvas = await page
      .locator("#stage canvas")
      .evaluate((el) => ({ w: el.width, h: el.height }));
    assert.equal(bytes.readUInt32BE(16), canvas.w, "PNG width must follow the renderer resolution");
    assert.equal(bytes.readUInt32BE(20), canvas.h, "PNG height must follow the renderer resolution");
  } finally {
    await context.close();
  }
});

test("TASK-203: disposes scene resources and stops the render loop", async () => {
  const { context, page } = await openApp();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error));
  try {
    await page.waitForSelector("#stage canvas");
    await page.waitForTimeout(300);
    const before = await page.evaluate(() => ({
      geometries: window.__forma.renderer.info.memory.geometries,
      textures: window.__forma.renderer.info.memory.textures,
    }));
    assert.ok(before.geometries > 0, "the scene should own geometry before disposal");
    const after = await page.evaluate(() => {
      window.__forma.dispose();
      window.__forma.dispose(); // must be idempotent
      document.querySelector('[data-product="watch"]').click(); // handlers must be inert
      return {
        geometries: window.__forma.renderer.info.memory.geometries,
        textures: window.__forma.renderer.info.memory.textures,
        canvas: document.querySelector("#stage canvas"),
        frame: window.__forma.renderer.info.render.frame,
      };
    });
    await page.waitForTimeout(300);
    const laterFrame = await page.evaluate(() => window.__forma.renderer.info.render.frame);
    assert.equal(after.geometries, 0, "all geometries must be released");
    assert.ok(after.textures <= 1, `only the renderer internal shadow texture may remain, got ${after.textures}`);
    assert.equal(after.canvas, null, "the canvas must be removed from the DOM");
    assert.equal(laterFrame, after.frame, "the render loop must stop after disposal");
    assert.deepEqual(errors, [], `no page errors expected, got ${errors.map(String)}`);
  } finally {
    await context.close();
  }
});

test("mobile: key overlays stay on-screen and never overlap", async () => {
  const viewports = [
    [320, 568], [360, 640], [390, 844], [412, 915], [568, 320], [667, 375],
    [375, 548], [390, 592], [390, 664], // iPhone with Safari toolbars visible
  ];
  for (const [width, height] of viewports) {
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    try {
      const page = await context.newPage();
      await page.goto(origin, { waitUntil: "load" });
      await page.waitForSelector("#stage canvas");
      await page.waitForTimeout(300);
      const result = await page.evaluate(() => {
        const names = [".topbar", ".status", ".product-switcher", ".product-copy", ".controls-panel", "#export-button", ".buy-button", ".hint"];
        const boxes = {};
        for (const name of names) {
          const el = document.querySelector(name);
          if (!el) continue;
          const r = el.getBoundingClientRect();
          if (r.width === 0 && r.height === 0) continue; // hidden on purpose
          boxes[name] = { x: r.x, y: r.y, right: r.right, bottom: r.bottom, width: r.width, height: r.height };
        }
        const offscreen = Object.entries(boxes)
          .filter(([, b]) => b.x < -0.5 || b.y < -0.5 || b.right > innerWidth + 0.5 || b.bottom > innerHeight + 0.5)
          .map(([name]) => name);
        const pairs = [
          [".status", ".product-copy"],
          [".product-copy", ".controls-panel"],
          ["#export-button", ".buy-button"],
          [".hint", ".buy-button"],
        ];
        const overlaps = pairs
          .filter(([a, b]) => {
            const one = boxes[a], two = boxes[b];
            if (!one || !two) return false;
            return Math.min(one.right, two.right) - Math.max(one.x, two.x) > 1
              && Math.min(one.bottom, two.bottom) - Math.max(one.y, two.y) > 1;
          })
          .map(([a, b]) => `${a} overlaps ${b}`);
        const gap = boxes[".product-copy"] && boxes[".controls-panel"]
          ? boxes[".controls-panel"].y - boxes[".product-copy"].bottom
          : 0;
        const stacked = !matchMedia("(max-width: 680px) and (max-height: 480px)").matches;
        return { offscreen, overlaps, gap, stacked, lifted: Boolean(window.__forma.camera.view?.enabled) };
      });
      const label = `${width}x${height}`;
      assert.deepEqual(result.offscreen, [], `${label}: these overlays fall outside the viewport`);
      assert.deepEqual(result.overlaps, [], `${label}: overlapping overlays`);
      if (result.stacked) {
        assert.ok(result.gap >= 110, `${label}: only ${Math.round(result.gap)}px between the copy card and the panel`);
      }
      assert.ok(result.lifted, `${label}: the camera must lift the product into the free band`);
    } finally {
      await context.close();
    }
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
