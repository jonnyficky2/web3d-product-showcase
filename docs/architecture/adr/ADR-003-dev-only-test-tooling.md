# ADR-003: Dev-Only Browser Test Tooling

## Status

Accepted. Applied on 2026-11-16.

## Context

TASK-003 requires reproducible browser smoke tests, and TASK-001 requires browser verification of the WebGL and module-load failure paths. The repository had no package manifest, no test runner, and no CI workflow, and `AGENTS.md` requires preserving the zero-build architecture.

The application must stay zero-build: `index.html` remains the only runtime artifact, loaded over plain HTTP with no bundler, transpiler, or build step.

## Options considered

| Option | App runtime impact | Browser support | Install cost | Decision |
|---|---|---|---|---|
| Playwright with bundled browsers (`playwright`) | None | Chromium only | ~150 MB browser download | Rejected — large download for a repo with no CI |
| `playwright-core` against the installed Google Chrome | None | Chrome/Chromium | 1 npm package, no download | Selected |
| Puppeteer against the installed Chrome | None | Chrome/Chromium | 1 npm package | Rejected — Playwright's locator API is a better fit for the existing DOM assertions |
| Hand-rolled Chrome DevTools Protocol client | None | Chrome/Chromium | No dependency | Rejected — more test code than the dependency it replaces |

## Decision

Add `package.json` and `package-lock.json` containing a single dev dependency, `playwright-core`, plus `tests/` run by Node's built-in test runner (`node --test`).

- The application runtime is unchanged: `index.html` is still the only file served, with no build step and no import of any package.
- `playwright-core` downloads no browser. Tests drive the Google Chrome already installed on the machine via `channel: "chrome"`.
- `npm install` is required once before `npm test`. The application itself still runs with `python3 -m http.server 8000` and no install step.
- `node_modules/` is ignored; `package-lock.json` is committed so the test toolchain is reproducible.
- The dependency is a test-only concern. ADR-002 continues to govern how Three.js itself is delivered in production.

## Consequences

- TASK-003 acceptance criteria become checkable locally with `npm test`.
- Browser verification of TASK-001 becomes repeatable rather than manual.
- CI is still not configured; adding a workflow that runs `npm ci && npm test` on a machine with Chrome installed remains future work.

## Related

- [TASK-003](../../project/tasks/MILESTONE-002/TASK-003.md)
- [TASK-001](../../project/tasks/MILESTONE-002/TASK-001.md)
- [ADR-002](ADR-002-production-dependency-delivery.md)
