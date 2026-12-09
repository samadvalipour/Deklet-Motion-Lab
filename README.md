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

## Feature system (v0.2.0)

`src/feature-manager.js` owns registration, enabled state, numeric parameter schemas, validation, reset and time-based blend weights. `src/feature-definitions.js` registers implemented capabilities; the Lab creates bilingual switches and sliders from the schema automatically. The UI never applies motion logic. To add a feature, register an ID and translation key, add translation tokens in both languages, implement a consumer in the relevant engine module using `features.weight(id)` or `features.isActive(id)`, then test on/off, transitions and the baseline. A zero-weight feature can skip its own expensive work. Transitions advance with simulation time, not wall time, so pause and exact reference pose freeze them. Default transition is 350 ms, using smoothstep; reversing mid-transition starts at the current weight. Parameter values are retained while disabled. The feature definitions can bind existing engine parameters to avoid duplicate state. Currently registered effects are the existing bell contraction and tentacle wave; both default enabled and keep their previous intensities. Their sliders have moved to Features. No new animation behaviors are added. Contraction toggles visual squeeze, not propulsion. Reset settings restores default feature flags and parameters. Unknown IDs or nonfinite feature parameters throw; out-of-range finite values clamp. The earlier motion API remains compatible.

```js
deklet.features.set('tentacleWave', false);
deklet.features.set('bellContraction', true);
deklet.features.setParameter('bellContraction', 'intensity', 0.8);
deklet.features.get('bellContraction');
```

## Free tentacles (v0.2.1)

The independent `freeTentacles` feature is enabled at 0.85 intensity by default. The two short root links receive additional guidance, preserving the existing attachment collar. Further down each ribbon, rest-pose attraction progressively decreases and the target direction blends toward a slow phase-offset sway and velocity-dependent trailing direction. The original wave effect remains separately controllable. Length/curvature constraints are retained with additional solver iterations while the effect is active. Rendering geometry, width profiles and head/body physics are unchanged. Turning the feature off fades its influence over 350 ms; with zero influence, the original target and constraint formulas are used. Existing positions and momentum settle naturally rather than being teleported. Exact reference pose bypasses the feature. Controls and labels appear automatically in the bilingual Features panel.

```js
deklet.features.set('freeTentacles', false);
deklet.features.set('freeTentacles', true);
deklet.features.setParameter('freeTentacles', 'intensity', 0.85);
```

## Organic idle (v0.2.2)

The independent `organicIdle` effect (enabled by default, 0.75 intensity) adds bounded whole-body buoyancy in idle mode. It waits until the previous glide slows, then ramps in over 1.4 seconds. Two slow oscillations per axis give a varied local float, with small pitch/roll offsets; the body is accelerated through the existing fluid integrator, so the attached rig follows naturally. No autonomous navigation or random frame jitter. Swim, explicit turn, settle, and exact reference pose take precedence. Switching off releases the local attraction through the Feature Manager's 350 ms transition; remaining momentum and tilt decay normally. Pause freezes simulation. Resizing shifts the idle anchor with the body. Motion can extend slightly beyond a nearby stage edge (no new boundary collision system).

```js
deklet.features.set('organicIdle', false);
deklet.features.setParameter('organicIdle','intensity',0.75);
```

## Independent tentacles (v0.2.3)

The independent `independentTentacles` effect (enabled by default, intensity 0.70) assigns each ribbon a deterministic individual phase, rate, amplitude, filtered turn response, distal stiffness and fluid damping profile. It preserves the first two guided links and existing root attachment/length/width geometry. Differences grow toward the tips. It runs with or without Free Tentacles, Tentacle Wave and Organic Idle, and the existing feature manager blends its influence over 350 ms. At zero influence the old rig formulas are used and per-ribbon response state is cleared. Exact reference pose bypasses it. This is not a collision avoidance system; crossings remain possible. Additional constraint iterations may increase CPU load when free dynamics are off.

```js
deklet.features.set('independentTentacles', false);
deklet.features.setParameter('independentTentacles','intensity',0.7);
```

## Water current (v0.2.4)

The independent `waterCurrent` feature is enabled at 0.65 intensity by default. A deterministic, slowly reversing two-dimensional flow produces fluid forces in world coordinates. The body receives the broad flow; ribbons receive local spatial shear interpolated between two samples per ribbon, with influence increasing past the two guided root links. Forces are integrated through the existing physics, not direct position writes. During navigation the body force is reduced to at most 30% and approaches zero at the target; explicit turns and settle suppress body current. Settle gradually suppresses ribbon current through the existing calm factor. The existing length and curvature constraints remain active, with additional iterations if needed. Turning the feature off fades it over 350 ms; zero influence skips flow sampling and restores prior equations. Reference pose and pause freeze simulation. This is a lightweight procedural approximation, not a full fluid simulation or a stage-boundary collision system.

```js
deklet.features.set('waterCurrent', false);
deklet.features.setParameter('waterCurrent','intensity',0.65);
```

## Organic propulsion (v0.2.5)

The independent `organicPropulsion` effect is enabled at 0.80 intensity by default. The bell contracts rapidly and recovers more slowly; the jet pulse peaks during contraction, followed by a low-drive, lower-drag glide. Phase remains continuous and the existing steering, propulsion-strength setting, alignment, speed cap and destination braking are retained. The new force fades toward the legacy drive near the destination; the visual squeeze still respects the separate Bell Contraction feature. At zero intensity or after the 350 ms disable blend, legacy equations apply exactly. No new force is applied in idle or settle. Existing positions and momentum are never teleported. This is a stylized physical approximation, not a measured jellyfish hydrodynamic model.

```js
deklet.features.set('organicPropulsion', false);
deklet.features.setParameter('organicPropulsion','intensity',0.8);
```

## Curvature stability (v0.2.6)

Structural bug fix, always active: `src/ribbon-constraints.js` replaces the one-sided bend correction with symmetric position-based projections and adds a signed curvature-variation constraint across four neighboring particles. Only excess variation beyond 0.12 radians is projected, allowing broad bends and preserving free/independent motion. Solver traversal alternates direction and ends with a length pass. Root inverse mass remains zero. Feature intensities, target functions, spring/drag coefficients, render spline, body physics and original pose are unchanged. No new toggle: rig stability is not an animation style. The threshold is a solver target, not an absolute bound after interacting finite-iteration projections. This adds work per pass; browser profiling remains necessary.

The attachment collar additionally limits excessive first-link tangent mismatch (0.45 rad target), avoiding folded offset edges during rapid turns while leaving distal freedom untouched. In the tested 30-second idle and redirect scenarios, the maximum signed curvature variation fell to approximately 6.94° and 11.34° respectively; all roots remained attached. No offset-edge reversals were detected in the sampled idle, normal swim or high-speed stress scenarios. This does not establish collision-free ribbons or replace browser visual QA.

## Soft body (v0.2.7)

The independent `softBody` feature is enabled at 0.65 intensity by default. A damped spring responds to longitudinal/lateral acceleration and angular velocity; bounded local stretch and shear relax elastically when acceleration subsides. The extra affine matrix has determinant one and applies to the complete bell, including eyes and highlights. All four attachment roots and hidden collars use the identical local deformation before the existing bell contraction/perspective transform. Maximum extra stretch is 6.5% on the local horizontal axis, with reciprocal vertical scale, and shear is bounded by 0.045 at full intensity. Existing body trajectory, rest ribbon widths/lengths, curvature solver, and bell contraction control are unchanged. Exact pose resets the spring. Off fades through the Feature Manager's 350 ms weight and restores legacy equations; paused simulation freezes the state. This is a lightweight elastic affine approximation, not a volumetric soft-body mesh.

```js
deklet.features.set('softBody', false);
deklet.features.setParameter('softBody','intensity',0.65);
```

## Dynamic depth (v0.2.8)

The independent `dynamicDepth` effect (enabled, default intensity 0.65) adds phase-offset, smoothed visual depth along each ribbon. A continuous distal envelope changes projected width by up to 10% and opacity by at most 0.07. The root and hidden collar retain the existing width, physical centerline, rest lengths, and solver. Perspective zero suppresses the effect; exact pose resets it. The original yaw-dependent draw order is intentionally retained to avoid introducing abrupt layer swaps when ribbons cross. This is a 2.5D visual approximation, not a 3D rig or collision avoidance system. Feature Manager provides independent bilingual controls and smooth disable. No new physics forces or head changes.

```js
deklet.features.set('dynamicDepth', false);
deklet.features.setParameter('dynamicDepth','intensity',0.65);
```

## Auto blink (v0.2.9)

The independent `autoBlink` feature is enabled by default, with frequency multiplier 1.00 (0.5–2.0). A deterministic pseudo-random scheduler varies the interval (normally 2.6–6.8 simulation seconds at 1x), with occasional double blinks. Both original eye sprites compress around their centers, with a small matching closed-lid curve at full closure. Each blink lasts 235 ms (75 ms close, 25 ms hold, 135 ms reopen); the frequency parameter changes intervals, not the blink animation speed. The existing open-eye drawing path, head transform, colors and physics are unchanged. Pause freezes the blink clock; exact reference pose clears it. Disabling uses the feature weight to reopen gently and resets the scheduler when the weight reaches zero. This is a lightweight sprite-based approximation, not a new eyelid mesh. Collision Avoidance is intentionally deferred.

```js
deklet.features.set('autoBlink', false);
deklet.features.setParameter('autoBlink','rate',1.5);
```

## Eye tracking (v0.2.10)

The independent `eyeTracking` feature is enabled at 0.80 intensity by default. Explicit `lookAt(x,y)` has priority over the active swim destination; `clearLook()` releases that override. The target is transformed from world space into the bell's local frame, with a bounded 5 px horizontal / 3.2 px vertical gaze envelope and exponential smoothing (12/s, approximately 83 ms time constant). The existing eye sprites shift together with a smaller offset for the far eye, preserving their shape, highlight and blink rendering. Tracking offsets replace the old explicit-look offsets rather than accumulating on top; combined yaw and gaze are bounded while tracking is active. When no target remains, the tracking offset returns toward zero. Disable fades to legacy explicit-look behavior; exact pose clears the tracker. No changes to body motion, steering, tentacle dynamics or palette. This is sprite translation, not independent pupil or iris rigging. Continuous mouse-hover tracking is deferred to the separate Mouse Tracking feature.

```js
deklet.lookAt(400,200);
deklet.clearLook();
deklet.features.set('eyeTracking',false);
deklet.features.setParameter('eyeTracking','intensity',0.8);
```

## Eye expressions (v0.2.11)

The independent `eyeExpressions` feature is enabled at 0.85 intensity by default, with Neutral selected. Choose Neutral, Happy, Surprised, Tired or Curious in the feature inspector. The original eye images are reshaped about their centers, using bounded width/height profiles and a smooth 12/s response. Curious uses different shapes for the two eyes. The expression transform composes before automatic blink compression and after tracking positions; exact pose bypasses it and resets the selected expression to Neutral. Disable fades to the unmodified eyes and retains the selected mode. Reset settings restores defaults. The Feature Manager supports optional numeric enum choices, rendered as translated native selects. No emotion inference, autonomous mood changes, new eye artwork or body physics changes are introduced; the future Emotions feature can drive the named API.

```js
deklet.setEyeExpression('happy');
deklet.getEyeExpression();
deklet.features.set('eyeExpressions',false);
deklet.features.setParameter('eyeExpressions','intensity',0.85);
```

## Emotive overlays (v0.2.12, experimental)

An independent visual-only `emotiveOverlays` feature (enabled, intensity 0.70, Minimal style). It reads the selected Eye Expressions mode even if eye reshaping is disabled, so the effects can be compared independently. Neutral has no accents; Happy adds blush, brow and sparkle; Surprised adds raised brows and an exclamation mark; Tired adds faint lower-eye marks and a relaxed brow; Curious adds asymmetric brows and a question mark. Playful adds stronger floating accents and a small sleep Z. Expression changes crossfade; animated accents use simulation time. All shapes are Canvas 2D paths drawn in the existing head coordinate system, following rotation, perspective, elastic deformation and character scale. No sprite, palette, physics or rig changes. Exact pose and disabled state hide the layer. Sadness/tears are not included because the current expression modes do not include sadness. Use the Features panel to compare the toggle off/on.

```js
deklet.setEyeExpression('happy');
deklet.features.set('emotiveOverlays', false);
deklet.features.setParameter('emotiveOverlays','intensity',0.7);
deklet.features.setParameter('emotiveOverlays','style',1); // Playful
```

## Anticipation (v0.2.13)

`anticipation` is enabled at 0.80 intensity. New destinations briefly gate propulsion while the existing steering and Eye Tracking can respond immediately. Preparation lasts up to 400 ms at full intensity, followed by a 120 ms smooth ramp; redirects at speed are shorter, and targets within 35 px are not delayed. Intensity controls preparation duration; the feature weight blends thrust back to its legacy behavior. Stop and reference pose cancel preparation. Existing water current and inertial drag remain active. This is a lightweight motor preparation stage, not a new physics solver.

## Autonomous movement (v0.2.14)

`autonomousMovement` is OFF by default to preserve stationary/manual behavior. Enable its toggle to begin occasional self-directed short swims after idle intervals. Activity adjusts the waiting time and destination radius; targets are deterministic pseudo-random points inside conservative viewport margins. Uses the existing anticipation, gaze and steering pipeline; automatic targets do not show the manual click marker. Manual swim commands replace automatic targets and restart the waiting interval; explicit turn, Stop and Settle suspend roaming. Idle resumes it, and toggling off/on re-arms it. An explicit look target prevents new automatic swims. Disabling cancels only an owned automatic target; a 14-second timeout releases stalled automatic targets. Pause/exact pose freezes updates. Reference pose clears and suspends autonomy until Idle, manual swim, or re-enable. Margins are heuristic, not collision avoidance or a guarantee the entire character stays inside the viewport. No new forces or global speed changes.

## Breathing (v0.2.15)

`breathing` is enabled at 0.75 intensity and 1x rate (four seconds per cycle; adjustable 0.5–1.5x). A slow local head expansion/contraction fades in while resting and fades out during swimming or explicit turns. The additional scale is bounded to ±1.8% horizontally and ±3% vertically at full intensity; it composes with Soft Body, not with propulsion forces. Roots and hidden collars receive the exact same local scale before the existing elastic deformation. Ribbon physical lengths/widths, motion equations, eye controls, and palette remain unchanged. Exact pose and disabled state remove the extra transform. The phase uses simulation time, so pause freezes breathing. This completes the six planned living-character features; Collision Avoidance remains deferred and Emotive Overlays remains experimental.

## Animation Library (v0.3.4)

See the [animation design standard](docs/animation-principles.md) and [four-phase implementation plan](docs/animation-library-plan.md). The Animation Library panel exposes all 12 clips, play/stop/replay, pause, speed, repeat, seeking and Play All. See [acting sheets](docs/animation-clips.md). API: `deklet.listAnimations()`, `deklet.playAnimation(id,{speed:1,repeat:false})`, `deklet.pauseAnimation()`, `deklet.seekAnimation(seconds)`, `deklet.stopAnimation()`, `deklet.getAnimationState()`, `deklet.drainAnimationEvents()`. Browser visual acceptance remains pending.

[Animation Library validation report](docs/animation-validation.md): executed checks and remaining visual acceptance.

Expressive revision: wider motion, full circular excitement, independently guided ribbon lift/tip, gaze channels, flow interpolation and travel endpoints. See updated acting sheets and validation report.

Stage fitting now preserves the authored motion envelope and gently moves to a feasible start position when necessary. A preparatory relocation can add time before timeline playback.

## Logo Motion (v0.3.5)

Three logo reveals in the Animation Library, with a separate Play logo motions action. See [logo motion choreography and validation](docs/logo-motion.md).

Natural logo-motion revision v0.3.6: tangent-aligned spiral, projected top-view depth approach, and curved curious entrance. See docs/logo-motion.md.

## Rig Lab v0.4.0

Independent head and ribbon controls, constrained handle IK, pose blending, persistent angular inertia, swim testing and five pose presets. [Scope and checks](docs/rig-lab.md).
