# Animation Library validation — v0.3.2

## Implementation

All 12 authored clips, independent source modules, timeline/curve sampling, player, per-channel blending, physical ribbon follow-through and bilingual inspector. The inspector supports selection, play, replay, pause/resume, stop, previous/next, repeat, speed 0.5–1.5×, seek and Play All. Original mascot assets preserved. All four implementation phases are on feature/animation-library; no main merge.

## Executed checks

- Phase 2: exact inactive-state comparison against the previous engine for 3,600 fixed steps; no divergence. Two proof clips exercised at three speeds.
- Phase 3: 36 playback runs (12 clips × 0.5, 1, 1.5×) at standard size.
- Phase 4: 36 more playback runs at 2× visual size, 26,319 fixed simulation steps; all completed with end events. Pinned root error zero. Worst relative segment-length error 3.2282% (Happy Dance); zero sampled edge reversals. These tests evaluate geometry and simulation, not visual clipping.
- Three animation test cases executed against the bundled modules through a JavaScript assertion harness: valid neutral endpoints, pause/seek/loop/cancel, unique deterministic finite clips.
- Lifecycle checks: repeat loop, paused timeline, seek while global pause is active, resize, replacement, manual swim cancellation and reference-pose override.
- Actual bundled UI handlers exercised in a DOM-shaped test harness: twelve options, Play All event chain, play/pause, seek, stop, previous/next and Persian localization. The event chain was advanced through player end events, not a real-time rendered browser sequence.
- Bundle JavaScript parsed; both translation catalogs match and static markup keys resolve.

| Clip | Worst segment-length error across tested speeds | Sampled edge reversals |
|---|---:|---:|
| Wave Hello | 0.213% | 0 |
| Excitement Burst | 2.473% | 0 |
| Happy Dance | 3.228% | 0 |
| Double Take | 0.619% | 0 |
| Panic Escape | 1.912% | 0 |
| Playful Loop | 1.308% | 0 |
| Dizzy Spin | 0.565% | 0 |
| Sneaky Approach | 1.850% | 0 |
| Peekaboo | 2.500% | 0 |
| Impatient Wiggle | 0.827% | 0 |
| Victory Dash | 1.648% | 0 |
| Shake Off | 0.601% | 0 |

## Remaining acceptance and known limits

Real-browser visual review, actual CPU/FPS measurement, full npm test and npm run build execution, and color-by-color review are not verified in this environment. Numerical results do not establish acting quality or guaranteed absence of clipping. The first Excitement Burst prototype produced edge reversals at excessive motion speed; timing, amplitudes and animation-only solver iterations were adjusted before the committed phase-2 implementation. Seek reinitializes the ribbon pose instead of replaying historical physics. Animated head travel is keyframed, ribbon motion is procedural, and bounds are heuristic. Peekaboo intentionally approaches the left stage edge. Starting a clip suspends autonomous movement until an explicit Idle command or re-enabling autonomy; the autonomous feature toggle itself is not modified. One active choreography at a time; no general-purpose multi-clip graph editor. Visual approval is still required before merging.

## Expressive revision v0.3.3

Added independent ribbon lift/tip/pose authority, authored gaze offsets, shape-preserving cubic flow interpolation, wider stretch/translation envelopes, actual position-derived velocities, per-axis stage fitting and persistent travel endpoints. Original art unchanged. At 900 × 650, 24 fixed-step playback runs at 1× and 1.5×, standard visual size. Wave Hello tip reaches about 75 px above bell center; Excitement Burst travels 209 px and turns 6.55 rad. Results:

| Clip | Max link error | Edge reversals | Peak displacement px |
|---|---:|---:|---:|
| wave-hello | 0.123% | 0 | 12.0 |
| excitement-burst | 1.172% | 0 | 209.0 |
| happy-dance | 1.249% | 0 | 94.2 |
| double-take | 1.781% | 0 | 112.6 |
| panic-escape | 1.081% | 0 | 371.2 |
| playful-loop | 0.801% | 0 | 204.1 |
| dizzy-spin | 0.911% | 0 | 30.0 |
| sneaky-approach | 0.951% | 0 | 193.8 |
| peekaboo | 0.584% | 0 | 461.4 |
| impatient-wiggle | 0.982% | 0 | 31.3 |
| victory-dash | 1.448% | 0 | 223.6 |
| shake-off | 1.024% | 0 | 13.0 |

Visual acceptance and full npm test/build still pending. Stage fitting reduces range in narrow viewports; Peekaboo deliberately crosses the canvas edge. Pose guide is constrained angular blending, not unrestricted IK. Numerical checks do not establish animation acting quality or absence of inter-ribbon intersections.
