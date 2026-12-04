# Session Log

## 2026-12-04 — Mobile viewport anchoring for iOS Safari

- A device screenshot showed the control panel clipped by Safari's bottom toolbar: fixed overlays were anchored to the layout viewport, which iOS extends behind the toolbar. The same screenshot still showed the pre-fix CTA layout, so that tab had not reloaded the earlier fix.
- Anchored overlays to a `100dvh` body (`100vh` fallback) with `position: absolute` instead of `position: fixed`, and added `env(safe-area-inset-bottom)` to the mobile panel bottom. Desktop, portrait and landscape canvas sizes verified unchanged.
- Extended the mobile overlay regression test with 375×548, 390×592 and 390×664 (iPhone with Safari toolbars visible).
- `npm test` → 12 passed, 0 failed.
- Compacted the mobile copy card (description hidden, title 34 px) and lifted the product 30 px with `camera.setViewOffset` on viewports up to 680 px wide. Measured at 320×568, 375×548 and 390×592: the product now sits between the card (ends at 264 px) and the panel, with 119–163 px of free band and no clipping. The reframe is cleared on desktop.
- Strengthened the mobile regression test: the stacked card/panel gap must be at least 110 px and the camera view offset must be active.
- `npm test` → 12 passed, 0 failed.
- Trade-off documented: the marketing description is hidden on mobile; title and specs remain.

## 2026-12-01 — Mobile layout audit and overlay fixes

- Measured eight viewports in Chrome. Found the copy card's fixed `bottom: 235px`: on 568×320, 640×360 and 667×375 the card's top became −172, −132 and −117 px, so the title left the viewport and overlapped the brand and status. At 320×568 the card overlapped the status line by 7 px.
- Also found the absolutely positioned pre-order CTA covered the PNG export button (34×6 px in portrait, 34×17 px in landscape) and squeezed the hint into a 102 px column.
- Fix: the mobile copy card is now anchored with `top: 96px` instead of `bottom: 235px`; the CTA is in normal flow at the bottom of the panel; the hint spans the full panel width. Added a short-viewport variant (`max-width: 680px` and `max-height: 480px`) that hides the description/specs, compacts the title and moves the panel to a 236 px bottom-right column, keeping the product visible.
- Added a mobile overlay regression test over six viewports: nothing leaves the viewport, and status/copy, copy/panel, PNG/CTA, hint/CTA pairs do not overlap.
- `npm test` → 12 passed, 0 failed.
- Synced project state, feature specs, accessibility audit, QA report, test plan/cases, README.

## 2026-12-01 — TASK-203 resource disposal lifecycle

- Added `disposeScene()`: cancels the tracked animation frame, removes resize and OrbitControls listeners, disposes every geometry and each unique material, disposes controls and renderer, forces context loss, and removes the canvas. Idempotent; exposed as `window.__forma.dispose()`; `pagehide` triggers it on real unload but skips bfcache restores.
- Product/colour/export handlers become inert through a `disposed` guard.
- Removed a redundant `caseMesh.geometry` replacement in `createWatch` that leaked the original geometry (the task file had flagged it).
- Added `TASK-203` test: geometries 10 → 0, canvas removed, render frame counter frozen, no page errors, double dispose safe.
- `npm test` → 11 passed, 0 failed.
- Closed TASK-203: board stats (DONE 13 / TODO 2 / TESTING 1), MILESTONE-004 at 100%; technical-debt entries TD-002/TD-004/TD-006 marked resolved; project state, QA report, test plan/cases, README synced.
- No implementation task remains unblocked: next work is TASK-006 (needs real hardware), CI wiring, browser matrix, and the ADR-002 production dependency migration.

## 2026-12-01 — TASK-202 PNG export and narrow-screen framing

- Added a `PNG` export control to the colour panel. It renders a fresh frame before calling `canvas.toBlob`, so the download is not blank despite `preserveDrawingBuffer: false`.
- Output filename is `forma-<product>-<colour>.png`; resolution equals the canvas backing store (`size × min(devicePixelRatio, 2)`). Rapid clicks are guarded by an `exporting` flag and a disabled button; failures surface in a `role="status"` live region.
- Fixed narrow-screen framing: the camera keeps a 34° vertical FOV on wide viewports and widens up to 62° below 1:1, holding horizontal framing constant. Products are no longer cropped on mobile or in exports.
- Added the `TASK-202` browser test (filename, non-blank size, PNG dimensions) and extended the resize test to assert the wider FOV.
- `npm test` → 10 passed, 0 failed.
- Closed TASK-202: board stats (DONE 12 / TODO 3 / TESTING 1), MILESTONE-003 at 100%, synced feature specs, project state, QA report, test plan/cases, README.
- Remaining: TASK-203 (disposal) is the only unblocked task; TASK-006 still needs real device hardware.

## 2026-12-01 — TASK-201 camera transition and mobile layout fixes

- Implemented a cancellable 350 ms ease-out camera-target tween (`tweenCameraTarget` / `updateCameraTween` in `index.html`). Switching again re-bases from the current target, `controls` "start" cancels it, user input keeps priority, and `prefers-reduced-motion` snaps instantly.
- Added `window.__forma` (camera/controls/renderer) as a read-only debug hook for tests and future TASK-006 measurements.
- Added `TASK-201` browser test: intermediate frames exist, target moves monotonically, settles near 350 ms.
- Fixed two mobile defects: the control hint was clipped behind the CTA (now a touch-specific hint with reserved width) and the product copy had poor contrast over the tan speaker (now a glass card matching the controls panel).
- `npm test` → 9 passed, 0 failed, ~10 s.
- Closed TASK-201: board stats (DONE 11 / TODO 4 / TESTING 1), MILESTONE-003 at 50%, TASK-202 now eligible; synced `PROJECT_STATE.md`, accessibility audit, QA report, test plan/cases, user flow, README.
- Next eligible: TASK-202 (snapshot export) or TASK-203 (resource disposal). TASK-006 still needs real device hardware.

## 2026-12-01 — TASK-204 reduced-motion 3D behavior

- Implemented the JavaScript side of `prefers-reduced-motion`: the render loop reads a live `matchMedia("(prefers-reduced-motion: reduce)")` signal and skips the idle auto-rotation step, so preference changes apply without reload. Orbit, zoom, and pan remain fully available.
- Added `tests/smoke.test.js` coverage (`TASK-204: honours prefers-reduced-motion for auto-rotation`) using Playwright's `reducedMotion` context option. Negative control run: frames differ under `no-preference`, identical under `reduce`.
- `npm test` → 8 passed, 0 failed, ~7 s.
- Closed TASK-204: board statistics (DONE 10 / TODO 5 / TESTING 1), MILESTONE-004 progress 50%, completed-task evidence, `PROJECT_STATE.md`, `ACCESSIBILITY_AUDIT.md`, `QA_REPORT.md`, `TEST_PLAN.md`, `TEST_CASES.md` (TC-007), `ROADMAP.md`, and README synced.
- Remaining P1 unblocked work: TASK-201 (camera tween). TASK-006 still needs real device measurements; TASK-002 and TASK-007 stay dependency-gated.

## 2026-11-30 — Product direction clarity (fictional brand, real-form references)

- Renamed the lineup to one brand voice: `Forma One` (360° speaker), `Forma Arc` (over-ear), `Forma Watch` (smartwatch). Replaces Sonic One / Studio Arc / Form Watch.
- Aligned UI copy and specs to real reference products: One → B&O Beosound A1 (18 h, IP67), Arc → AirPods Max / WH-1000XM5 (40 mm, 30 h, adaptive ANC), Watch → Apple Watch (OLED always-on, 50 m, 18 h). Removed the implausible "24 h battery" desk speaker and "7 days" watch claims.
- Not a real-brand showcase: no logos, no affiliation, no purchase links. Brand stays fictional to avoid trade-dress and trademark exposure while still reading as a real product.
- Updated `index.html` (tabs, initial copy, product registry, mailto subject), `tests/smoke.test.js` (4 assertions), `README.md`, `docs/PRD.md`, `docs/USER_FLOW.md`, `docs/TASKBOARD.md`, and the TASK-001 evidence note. Historical session entries keep the old names.
- `npm test` → 7 passed, 0 failed, ~3.6 s.
- No task status changed; TASK-006 remains the only TESTING task.

## 2026-11-16 — TASK-003 implementation and TASK-001 browser verification

- Added a browser smoke test suite: `package.json`, `package-lock.json`, `.gitignore`, `tests/server.js`, `tests/smoke.test.js`. Single dev dependency `playwright-core` drives the installed Google Chrome; no browser download. Tooling decision recorded in ADR-003.
- Fixed a real defect in `index.html`: `showFormaFallback` now keeps the first diagnosis, so a WebGL failure no longer reports a network failure.
- Verified TASK-001 in Google Chrome: normal load, WebGL-unavailable, and CDN/module-failure paths all produce a visible `role="alert"` fallback while the DOM product summary stays readable.
- `npm test` → 7 passed, 0 failed, exit code 0, ~4.4 s.
- Corrected the task board: TASK-002 and TASK-003 were reported DONE without artifacts; TASK-003 is now genuinely DONE, TASK-002 is TODO and still dependency-gated by TASK-006. Statistics, milestone progress, the recommended next task, and the completed-task evidence table were resynchronised.
- Refreshed stale `index.html` line references across the documentation after the one-line source change.
- Updated `PROJECT_STATE.md`, `TASK_BOARD.md`, `TEST_PLAN.md`, and `QA_REPORT.md`.
- Still pending: Firefox/Safari/Edge, real mobile devices, CI workflow, and TASK-006 runtime performance metrics.

## 2026-11-09 — Documentation system generation

- Discovered a single-file Three.js r169 WebGL application.
- Confirmed no package manifest, tests, local 3D assets, backend, API, database, or deployment workflow.
- Created structured documentation based only on repository evidence.
- Application source was not modified.

## 2026-11-09 — TASK-001 implementation

- Added accessible runtime fallback UI and error handlers for module/CDN failures.
- Added WebGL context detection around renderer initialization.
- Static smoke assertion and module syntax check passed.
- Browser failure-path verification remains pending; task status is `TESTING`.

## 2026-11-10 — TASK-001 verification attempt

- Rechecked the fallback implementation and confirmed the WebGL guard, module error handler, unhandled-rejection handler, and accessible alert remain present in `index.html`.
- Static validation passed with `git diff --check`; Node.js is available, but no Chromium, Chrome, or Playwright executable is installed for browser execution.
- WebGL-disabled, CDN/module-failure, and normal-load scenarios remain `PENDING`; TASK-001 stays `TESTING`.

## 2026-11-12 — TASK-001 static verification

- Rechecked the visible accessible fallback, WebGL initialization guard, module-load error handler, and relevant unhandled-rejection handler in `index.html`.
- Module syntax validation passed with Node.js using the inline module extracted from `index.html`.
- No Chromium, Chrome, or Playwright executable is installed; WebGL-disabled, CDN/module-failure, and normal-load browser scenarios remain `PENDING`.
- TASK-001 remains `TESTING`; no application source changes were required.

## 2026-11-10 — TASK-006 verification attempt

- Revalidated renderer, DPR, shadow, render-loop, product-group, and geometry settings against `index.html`.
- No browser profiler is installed, so low-tier mobile and desktop runtime metrics remain `UNKNOWN` and the task stays `TESTING`.
- No rendering settings or application source were changed.

## 2026-11-09 — TASK-006 baseline measurement

- Inventory captured for renderer settings, shadow configuration, render loop, product group count, and structural mesh estimate.
- Added reproducible browser measurement procedure and low-tier/desktop matrix.
- Runtime FPS, frame time, actual draw calls, and GPU memory remain `UNKNOWN` because browser/device profiling is unavailable.
- Task status is `TESTING`; TASK-002 and TASK-007 remain dependency-gated.

## 2026-11-09 — TASK-004 dependency strategy

- Compared direct CDN, vendored modules, and package-managed local bundle options.
- Accepted ADR-002: keep pinned CDN for the prototype; require reproducible local delivery before production.
- No application source or dependency delivery was migrated.
- TASK-004 is complete with ADR evidence.

## 2026-11-09 — TASK-205 documentation reconciliation

- Reconciled legacy README, PRD, architecture, user-flow, taskboard, QA, accessibility, security, and audit claims with current source evidence.
- Corrected production-ready, Google Fonts, loading-size, lighting terminology, fallback, and release-status drift.
- Validated links and preserved unresolved runtime/device limitations as `PENDING` or `UNKNOWN`.
- TASK-205 is complete.
