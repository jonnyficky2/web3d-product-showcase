# Project State

**Last verified:** 2026-12-01

## Current status

**Phase:** Functional visual prototype / pre-production hardening.

The core interactive scene exists in `index.html`. Production readiness work remains pending.

## Implemented

- Three.js WebGL renderer and procedural scene.
- Three product variants with visibility switching.
- Product lineup aligned to real-form references with honest specs on 2026-11-30 (Forma One / Arc / Watch; fictional brand, no affiliation).
- PBR-style materials and three color swatches.
- OrbitControls with damping, zoom limits, pan, and polar limits.
- Auto-rotation cooldown after interaction.
- Cancellable 350 ms camera-target tween on product switch (TASK-201), with reduced-motion snap.
- Mobile layout fixes: touch-specific control hint, a glass card behind the product copy for contrast, an aspect-aware FOV that stops cropping products on narrow screens, a copy card anchored below the status (no more negative top on short/landscape viewports), a compact short-landscape variant, an in-flow CTA that no longer covers the PNG control or the hint, overlays anchored to a `100dvh` body so iOS Safari's bottom toolbar no longer clips the control panel, a compact mobile copy card, and a 30 px camera lift that keeps the product between the card and the panel.
- PNG snapshot export from the colour panel (TASK-202), resolution tied to `min(devicePixelRatio, 2)`.
- Idempotent scene disposal (TASK-203): geometry/material disposal, controls and renderer teardown, animation cancel, listener removal, canvas removal; exposed as `window.__forma.dispose()` and triggered on real unload.
- Responsive DOM overlay and mailto CTA.
- WebGL and module-load fallback, verified in Google Chrome on 2026-11-16 (TASK-001).
- Browser smoke test suite covering load, product switching, colour swatches, resize, CTA generation, reduced-motion, both failure paths, and mobile overlay geometry across six viewports (TASK-003, TASK-204). Run with `npm test`.

## Incomplete or pending

- Adaptive low-end performance strategy.
- Loading state.
- CI workflow for the test suite.
- Production dependency migration, deployment configuration, and security headers. ADR-002 now defines the strategy; implementation remains pending.
- Runtime performance measurements on real low-tier mobile hardware (TASK-006).

## Known risks

- CDN-only runtime dependency.
- Continuous rendering with DPR up to 2 and 2048 shadow map.
- The test suite drives the installed Google Chrome only; Firefox, Safari, and Edge remain unverified.
- Legacy documentation claims were reconciled on 2026-11-09; browser verification landed on 2026-11-16 and is limited to Chrome.

## Current priorities

1. Complete TASK-006 browser/device measurements, then define and implement the performance budget/tuning tasks.
2. Establish a CI workflow that runs `npm ci && npm test` on a runner with Chrome installed.
3. Verify the remaining browser matrix (Firefox, Safari, Edge) when tooling allows.
