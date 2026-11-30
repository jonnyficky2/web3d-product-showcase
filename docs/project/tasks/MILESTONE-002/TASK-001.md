# TASK-001 — Add WebGL and Module Fallback

- **Task ID:** TASK-001
- **Title:** Add WebGL and module fallback
- **Milestone:** MILESTONE-002
- **Priority:** P0
- **Status:** DONE
- **Type:** Reliability
- **Complexity:** S
- **Created date:** 2026-11-09
- **Completed date:** 2026-11-16
- **Dependencies:** TASK-101 DONE
- **Related requirement IDs:** FR-101
- **Objective:** Show an accessible fallback when WebGL or CDN module loading fails.
- **Background:** Current initialization can leave a blank page on runtime failure.
- **Scope:** Guard renderer/module initialization and add fallback UI.
- **Out of scope:** Replacing Three.js.
- **Affected modules:** `index.html`
- **Expected files:** `index.html`, `docs/project/PROJECT_STATE.md`
- **Implementation Guidance:** Guard module/renderer startup and preserve a usable DOM product summary when WebGL fails.
- **Acceptance criteria:** WebGL unavailable and module failure each produce visible, accessible guidance; normal load remains unchanged. Static smoke and syntax checks pass; browser failure-path verification remains pending.
- **Testing requirements:** Browser with WebGL disabled and blocked CDN.
- **Definition of Done:** Both failure paths verified in a browser, normal load verified, and status synchronized.
- **Execution notes:** Browser verification was completed on 2026-11-16 through the TASK-003 harness.

## Implementation

- `index.html` — accessible `role="alert"` fallback panel, module error and unhandled-rejection handlers, and a WebGL context guard that throws before renderer construction.
- `index.html` — one-line change on 2026-11-16: `showFormaFallback` now keeps the first diagnosis. Previously the generic module-failure message overwrote the specific WebGL message, so a GPU-disabled user was told to check their network connection.

## Verification

Automated browser verification via `npm test` (see [TASK-003](TASK-003.md)):

| Scenario | Result | Evidence |
|---|---|---|
| Normal load | pass | `#stage canvas` present, fallback hidden, default tab/swatch state correct |
| WebGL unavailable | pass | fallback visible, `role="alert"`, message `3D preview is unavailable because WebGL could not be initialized. Enable hardware acceleration and reload the page.` |
| CDN/module load failure | pass | fallback visible, `role="alert"`, message `The 3D preview could not load. Check your connection, enable WebGL, and reload the page.` |
| DOM product summary survives failure | pass | `#product-title` still reads `Forma One.` while the fallback is shown |

Command and full output: `npm test` → 7 passed, 0 failed, exit code 0 on 2026-11-16.

## Remaining limits

- Only Google Chrome was exercised. Other engines are unverified.
- The WebGL failure path was simulated by stubbing `getContext` for `webgl*` contexts; it was not reproduced by physically disabling GPU acceleration.
