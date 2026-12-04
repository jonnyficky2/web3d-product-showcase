# Test Cases

| ID | Scenario | Expected result | Status |
|---|---|---|---|
| TC-001 | Initial load over HTTP | Scene and speaker appear | Manual pending |
| TC-002 | Click each product tab | Correct group and copy are shown | Manual pending |
| TC-003 | Click each swatch | Active product material changes | Manual pending |
| TC-004 | Drag/zoom/pan canvas | Controls respond within limits | Manual pending |
| TC-005 | Resize viewport | Camera and renderer resize | Manual pending |
| TC-006 | Disable WebGL | Accessible fallback appears | Implemented; browser verification pending |
| TC-007 | Enable reduced motion | Forced rotation is reduced/disabled | Automated in `tests/smoke.test.js` (TASK-204) |
| TC-008 | Click CTA after product switch | Mailto subject matches product | Manual pending |
| TC-009 | Switch product and watch camera | Target eases over ~350 ms without snapping | Automated in `tests/smoke.test.js` (TASK-201) |
| TC-010 | Click PNG after picking product and colour | Downloaded PNG is non-blank and matches the view | Automated in `tests/smoke.test.js` (TASK-202) |
| TC-011 | Call `window.__forma.dispose()` | Geometry released, canvas removed, render loop stopped, repeated call safe | Automated in `tests/smoke.test.js` (TASK-203) |
| TC-012 | Open at nine portrait and landscape viewports | Overlays stay on-screen, status/copy/panel/PNG/CTA do not overlap, ≥110 px free band between card and panel, camera lift active | Automated in `tests/smoke.test.js` (mobile layout regression) |
