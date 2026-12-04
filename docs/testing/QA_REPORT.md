# QA Report

**Date:** 2026-11-16

## Scope

Browser smoke verification in installed Google Chrome (headless), driven by `playwright-core` through Node's built-in test runner. Command: `npm test`.

The application was served over HTTP from the repository root by `tests/server.js`.

## Results

- Source structure: pass, single entry point identified.
- Dependency manifest: pass — `package.json` exists and contains one dev dependency (`playwright-core`); the application runtime remains zero-build.
- Automated tests: pass — 12 passed, 0 failed, exit code 0, ~14 s.
- Local HTTP server: pass — the test server serves the app on `127.0.0.1`.
- WebGL runtime: pass — WebGL2 context available, scene renders, `#stage canvas` present.
- WebGL failure path: pass — fallback visible with `role="alert"`, message `3D preview is unavailable because WebGL could not be initialized. Enable hardware acceleration and reload the page.`, DOM product summary still readable.
- CDN/module failure path: pass — fallback visible with `role="alert"`, message `The 3D preview could not load. Check your connection, enable WebGL, and reload the page.`
- Product switching, colour swatches, resize, and CTA generation: pass.
- Camera transition: pass — target eases monotonically to 1.45, settles near 350 ms, no snap.
- Mobile product framing: pass — at 320×568, 375×548 and 390×592 the speaker, headphones and watch sit between the copy card (ends at 264 px) and the control panel.
- PNG export: pass — filename `forma-headphones-slate.png`, 318 KB export inspected by eye, PNG dimensions equal the canvas backing store (DPR 2 on mobile).
- Scene disposal: pass — 10 geometries → 0, canvas removed, render frame counter frozen, no page errors, second dispose is a no-op.
- Mobile overlays: pass — at nine portrait and landscape viewports no tracked overlay leaves the viewport, none of the status/copy, copy/panel, PNG/CTA, hint/CTA pairs overlap, the stacked card/panel gap is at least 110 px and the camera view offset is active.
- CI execution: not applicable — no workflow is configured.
- Reduced motion: pass — verified in Chrome through Playwright emulation (`reducedMotion: "reduce"`); a real OS-level toggle remains unverified.
- Firefox, Safari, Edge, real iOS/Android devices, and CPU/GPU throttling: not executed in this environment.

## Defect found and fixed during this run

The generic module-failure message overwrote the specific WebGL diagnosis, so a user with hardware acceleration disabled was told to check their network connection. `showFormaFallback` in `index.html` now keeps the first diagnosis. Both paths are now distinguishable and asserted by the suite.

## QA conclusion

The implemented fallback paths and the core interaction contracts are browser-verified in Google Chrome. The project is still not fully release-verified: the remaining browser matrix, real-device performance measurements (TASK-006), and CI execution remain outstanding.
