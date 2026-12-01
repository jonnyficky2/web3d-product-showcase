# Accessibility Audit

## Strengths

- Semantic regions and labeled navigation exist.
- Product tabs and color controls expose `aria-label` and `aria-pressed`.
- Reduced-motion CSS exists for UI transitions.
- JavaScript auto-rotation honours `prefers-reduced-motion` and stops forced rotation (TASK-204, verified in `tests/smoke.test.js`).

## Findings

- WebGL fallback is implemented but browser failure-path verification is pending.
- Canvas has no dedicated accessible description or keyboard 3D interaction model.
- The `Support` navigation target does not exist.
