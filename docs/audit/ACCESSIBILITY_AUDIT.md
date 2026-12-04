# Accessibility Audit

## Strengths

- Semantic regions and labeled navigation exist.
- Product tabs and color controls expose `aria-label` and `aria-pressed`.
- Reduced-motion CSS exists for UI transitions.
- JavaScript auto-rotation honours `prefers-reduced-motion` and stops forced rotation (TASK-204, verified in `tests/smoke.test.js`).
- Camera transitions snap instead of animating under `prefers-reduced-motion` (TASK-201).
- Mobile product copy sits on an opaque glass card, raising body-text contrast above the 3D scene, and is anchored below the status line so it is never clipped on 320 px-wide or landscape viewports.
- On mobile the pre-order CTA no longer covers the PNG export button or the gesture hint, and both keep their full labels and focus order.
- On mobile the marketing description is hidden to keep the product visible; the eyebrow, title and specs stay, and the full description remains on desktop. This is a deliberate content adaptation, not a hidden control.

## Findings

- WebGL fallback is implemented but browser failure-path verification is pending.
- Canvas has no dedicated accessible description or keyboard 3D interaction model.
- The `Support` navigation target does not exist.
