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

## Localization

`src/i18n.js` is the single source of truth for English and Persian UI strings. Add keys to both catalogs and use `data-i18n`, `data-i18n-aria`, or `data-i18n-alt` for markup; use `translate(locale,key,values)` for dynamic UI strings. Language selection is stored locally when browser storage is available, defaults to English, and mirrors the UI for Persian (RTL). The engine and public motion API remain language-independent. Persian uses installed Vazirmatn, Tahoma or the system fallback; no remote fonts are loaded.

## Character size

`deklet.setCharacterScale(value)` sets visual size from 0.5 to 2 (default 1); `deklet.getCharacterScale()` returns it. The lab slider displays the multiplier as a percentage. Scaling is a single canvas transform around the bell center, independent of simulation, depth, speed, destination, and viewport size. The full rig overlay scales with the character, while the target marker and velocity vector stay in world coordinates. Reset settings restores 100%. Large sizes may be clipped at the stage boundary.

## Sidebar

The Motion Lab inspector uses native HTML disclosure panels: Appearance (open by default), Motion controls, Behavior, and Diagnostics. Motion sliders are grouped into body/swimming, tentacles, and fluid/depth. Demo and pause remain accessible above the panels; reset remains below. Collapse all closes every panel without changing engine state. No JavaScript framework or engine changes are needed. All labels use the shared English/Persian catalog.
