# Deklet Motion Lab

Offline procedural animation sandbox. Open the generated `index.html` directly in a browser.

## Project status — animation research frozen (2026-12-09)

The active product line is v0.5.0 (based on v0.2.0) on `main`. Retain the original mascot, palette, character-size controls, English/Persian UI, basic swimming and existing feature manager. Dedicated animation authoring, advanced procedural movement experiments, character acting, the Animation Library, logo-motion sequences and Rig Lab are out of the active scope.

All research through v0.4.0 is preserved at [archive/animation-engine](https://github.com/samadvalipour/Deklet-Motion-Lab/tree/archive/animation-engine), snapshot `57e62beba5bbb6b10bcc78cbda8104626a96d1b5`. Stacked PRs #8–#21 were closed without merging; their branches and commit history remain intact. Do not merge these experiments into main or resume animation work unless the project owner explicitly changes the scope.

`gh-pages` is a deployment-only branch: publish only the selected generated `index.html` and `.nojekyll`. Its current selected build is v0.2.0, not the archived v0.4.0. Development pushes must not automatically promote experimental builds. GitHub Pages settings and live deployment are managed separately.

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

## Feature system (v0.2.0)

`src/feature-manager.js` owns registration, enabled state, numeric parameter schemas, validation, reset and time-based blend weights. `src/feature-definitions.js` registers implemented capabilities; the Lab creates bilingual switches and sliders from the schema automatically. The UI never applies motion logic. To add a feature, register an ID and translation key, add translation tokens in both languages, implement a consumer in the relevant engine module using `features.weight(id)` or `features.isActive(id)`, then test on/off, transitions and the baseline. A zero-weight feature can skip its own expensive work. Transitions advance with simulation time, not wall time, so pause and exact reference pose freeze them. Default transition is 350 ms, using smoothstep; reversing mid-transition starts at the current weight. Parameter values are retained while disabled. The feature definitions can bind existing engine parameters to avoid duplicate state. Currently registered effects are the existing bell contraction and tentacle wave; both default enabled and keep their previous intensities. Their sliders have moved to Features. No new animation behaviors are added. Contraction toggles visual squeeze, not propulsion. Reset settings restores default feature flags and parameters. Unknown IDs or nonfinite feature parameters throw; out-of-range finite values clamp. The earlier motion API remains compatible.

```js
deklet.features.set('tentacleWave', false);
deklet.features.set('bellContraction', true);
deklet.features.setParameter('bellContraction', 'intensity', 0.8);
deklet.features.get('bellContraction');
```

## v0.5.0 — active scope: optional perspective

Dynamic perspective is a third optional feature, enabled by default with the existing intensity 0.68 and range 0–1.4. It retains the chosen intensity during the 350 ms toggle transition. Both ribbon rig and renderer consume the same effective parameter; disabled equals the legacy manual perspective value of zero (base shading, physical roll and explicit look remain). Six motion parameters remain independent. No archived animation modules are restored. Version 0.5.0 distinguishes this active line from archived v0.2.1–v0.4.0. Validation: 600 fixed steps each for enabled baseline and disabled-vs-zero exact parity, transition/reset checks, renderer parameter spy and feature manager assertions; real browser visual and full Node suite pending. Publishing is manual.
