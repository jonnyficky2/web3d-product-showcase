# Test Plan

## Automated smoke suite

The suite drives the installed Google Chrome through `playwright-core` and Node's built-in test runner. The application is served over HTTP by a dependency-free static server in `tests/server.js`.

```bash
npm install   # once — downloads playwright-core only, no browser
npm test
```

Expected result: **7 passed, 0 failed** (verified 2026-11-16, ~4.4 s, exit code 0).

| Test file | Coverage |
|---|---|
| `tests/smoke.test.js` | initial load, product switching, CTA generation, colour swatches, resize, WebGL failure path, CDN/module failure path |

Failure simulation is deterministic rather than environmental:

- **WebGL unavailable** — `HTMLCanvasElement.prototype.getContext` is stubbed for `webgl*` contexts before page scripts run.
- **CDN/module failure** — requests matching `cdn.jsdelivr.net` are aborted.
- **Reduced motion** — the browser context is created with `reducedMotion: "reduce"` and the canvas must render identical frames over time.

Tooling decision: [ADR-003](../architecture/adr/ADR-003-dev-only-test-tooling.md).

## Manual baseline

Run a local HTTP server, open the root page, and verify:

1. Speaker loads.
2. Tabs switch exactly one visible product.
3. Swatches update the active product.
4. Orbit, zoom, and pan respect limits.
5. Resize and orientation changes preserve aspect ratio.
6. CTA subject matches the active product.
7. Camera target eases on product switch (~350 ms) instead of snapping.
8. The PNG control downloads a non-blank image of the current product, colour and camera view.
9. `window.__forma.dispose()` releases renderer resources and stops animation without throwing.
10. At portrait and short-landscape viewports, every overlay stays inside the viewport and the status, copy, control panel, PNG and CTA never overlap.

Items 1, 2, 3, 5, and 6 are now also covered by the automated suite; orbit/zoom/pan limits remain manual.

## Required future matrix

Desktop Chrome/Firefox/Safari/Edge, iOS Safari, Android Chrome, reduced-motion enabled, WebGL disabled, offline/CDN blocked, and throttled low-end CPU/GPU.

Currently unverified: Firefox, Safari, Edge, real iOS/Android devices, a real OS-level reduced-motion toggle, and CPU/GPU throttling.
