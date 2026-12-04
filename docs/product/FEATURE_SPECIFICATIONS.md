# Feature Specifications

## Product scene

`index.html` constructs speaker, headphones, and watch groups using primitive geometry and Three.js materials. Hidden product groups remain in the scene graph but are not visible.

## Controls

OrbitControls uses damping factor `0.06`, minimum distance `4.2`, maximum distance `12`, and polar limits `0.25` to `Math.PI * 0.49`.

## Color state

The palette is Sand `#c5a982`, Slate `#647f9e`, and Rose `#a56768`. Only the active product's `colorMaterials` array is updated.

## Snapshot export

A `PNG` button in the colour panel renders a fresh frame and downloads the canvas backing store as `forma-<product>-<colour>.png`. Resolution is the canvas size times `min(devicePixelRatio, 2)`. One export runs at a time; an unsupported `toBlob` reports through a polite live region instead of saving an empty file.

## Responsive framing

Above a 1:1 aspect ratio the camera keeps a 34° vertical FOV. Below it the FOV widens up to 62° to hold the horizontal framing constant, so narrow screens do not crop the product.

## Mobile overlays

Below a 680 px viewport width the product copy becomes a card anchored 96 px from the top, so it never collides with the status line or leaves the viewport. The pre-order CTA stays in normal flow at the bottom of the control panel; the export and hint controls keep their own space. On mobile the card keeps the eyebrow, title and specs; the marketing description is hidden. The camera applies a 30 px downward view offset (cleared above 680 px) so the product sits in the free band between the card and the panel. On short viewports (680 px wide or less and 480 px tall or less) the card also drops the specs and the control panel moves to a 236 px column at bottom-right. Overlays are positioned inside a `100dvh` body rather than the layout viewport, so mobile browser toolbars do not cover the bottom panel, and the panel reserves `env(safe-area-inset-bottom)` for the home indicator.

## CTA

The current CTA opens `mailto:hello@forma.example` with a product-name subject. Variant inclusion is planned.
