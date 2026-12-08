# Deklet Motion Lab

Offline procedural animation sandbox. Open the generated `index.html` directly in a browser.

## Development

Node.js 18+; no dependencies or install step. Run `npm test` for the headless physics smoke test and `npm run build` after editing source. Commit the generated `index.html` alongside its sources. Do not edit it directly. The build uses an explicit module order and supports named imports/export lists only.

## Architecture

- `src/core.js`: constants, defaults, math and reference geometry.
- `src/physics.js`: body, swim cycle, steering and dynamics (no DOM).
- `src/ribbon-rig.js`: ribbon geometry, constraints and spline sampling (no DOM).
- `src/assets.js`: embedded original image data.
- `src/appearance.js`: palette and texture processing.
- `src/renderer.js`: canvas rendering and debug overlays.
- `src/deklet.js`: public engine facade and frame loop; no lab UI.
- `src/lab.js`, `src/lab.html`, `src/lab.css`: sandbox controls, markup and styles.

The lab uses the engine facade for state, parameters, colors, pause, debug, resize and motion commands. Future feature toggles belong in the engine, not in the lab. The existing Motion API remains compatible (`window.deklet`).
