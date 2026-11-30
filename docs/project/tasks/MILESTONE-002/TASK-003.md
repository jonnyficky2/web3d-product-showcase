# TASK-003 — Add Browser Smoke Tests

- **Task ID:** TASK-003
- **Title:** Add browser smoke tests
- **Milestone:** MILESTONE-002
- **Priority:** P1
- **Status:** DONE
- **Type:** QA
- **Complexity:** M
- **Created date:** 2026-11-09
- **Completed date:** 2026-11-16
- **Dependencies:** TASK-001 DONE
- **Related requirement IDs:** NFR-103
- **Objective:** Automate core interaction regression checks.
- **Background:** No test runner or browser test existed; the task board previously reported this task as complete without any test artifact.
- **Scope:** Load, product switch, color switch, resize, and CTA checks.
- **Out of scope:** Full visual regression suite.
- **Affected modules:** Application and test configuration.
- **Expected files:** `package.json`, test files, CI configuration (technology pending).
- **Implementation Guidance:** Choose the smallest browser test tool that supports the zero-build application and document the choice.
- **Acceptance criteria:** Tests run reproducibly and fail on core regressions.
- **Testing requirements:** Headless browser in CI and local mode.
- **Definition of Done:** Test command documented and passing.
- **Execution notes:** Adopted `playwright-core` driving the installed Google Chrome through Node's built-in test runner; see [ADR-003](../../../architecture/adr/ADR-003-dev-only-test-tooling.md). The application runtime stays zero-build.

## Implementation

- `package.json` / `package-lock.json` — dev-only dependency `playwright-core`; scripts `npm test` and `npm run serve`.
- `.gitignore` — ignores `node_modules/`.
- `tests/server.js` — dependency-free static file server that serves the repository root over HTTP for the tests.
- `tests/smoke.test.js` — seven `node:test` cases covering load, product switching, CTA generation, colour swatches, resize, and both TASK-001 failure paths.
- `index.html` — one-line fix so the first fallback diagnosis is preserved (see TASK-001).

## Test cases

| Test | Coverage |
|---|---|
| renders the WebGL scene and keeps the DOM product summary usable | initial load, canvas present, fallback hidden, default tab and swatch state |
| switches between all three products and updates copy, specs and CTA | all three tabs, title, category, specs count, CTA label, `aria-pressed` |
| generates a product-specific mailto CTA | `mailto:` subject per product |
| applies each colour swatch to the active product | all three swatches, `aria-pressed` exclusivity |
| resizes the canvas with the viewport | renderer resize path |
| TASK-001: shows an accessible fallback when WebGL is unavailable | WebGL guard path, `role="alert"`, specific diagnosis |
| TASK-001: shows actionable guidance when the CDN module cannot load | module failure path, `role="alert"`, actionable message |

## Verification

Command:

```bash
npm install   # once, downloads playwright-core only
npm test
```

Result on 2026-11-16: **7 passed, 0 failed**, exit code 0, ~4.4 s. Output archived in the session log.

- WebGL failure is simulated by stubbing `HTMLCanvasElement.prototype.getContext` for `webgl*` contexts before page scripts run.
- Module failure is simulated by aborting requests matching `cdn.jsdelivr.net`.
- Failure-path evidence: WebGL message is `3D preview is unavailable because WebGL could not be initialized. Enable hardware acceleration and reload the page.`; module message is `The 3D preview could not load. Check your connection, enable WebGL, and reload the page.`

## Remaining limits

- Only Google Chrome is exercised. Firefox, Safari, and Edge remain unverified.
- The suite covers DOM and interaction contracts, not visual regression or rendering output.
- CI is not configured. The tests require a machine with Chrome installed.
