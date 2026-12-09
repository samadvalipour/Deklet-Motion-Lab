# Logo Motion — v0.3.5

Three reusable deterministic logo reveals use the current Deklet head and four traced ribbon rigs. No GIFs or new artwork. All share a viewport-centered neutral pose with a 350 ms final hold; after a non-looping clip the logo remains static until another action. This matches the lab's original-pose rig, not a pixel-comparison against the original reference image. Orbit Reveal (3.4 s): distant small mascot follows a contracting spiral, grows, settles. Jelly Pulse Reveal (2.6 s): small jelly head pulses, eyes fade in, four ribbons emerge in succession. Playful Peek & Pop (3.4 s): peek from left edge, look around, sweep into center. Final logo fits viewport and selected color/size; small stages may reduce final scale. Separate timeline sampler makes seeking deterministic; repeat restarts the entrance intentionally. UI: select Logo-prefixed entries in Animation Library or Play logo motions to see the three sequentially. Existing 12 character clips remain unchanged.

## Validation

- logo-orbit 900×650 scale 1: root error 0, maximum link error 4.39648317751562e-14, sampled edge reversals 0.
- logo-pulse 900×650 scale 1: root error 0, maximum link error 7.083222897108499e-14, sampled edge reversals 0.
- logo-peek 900×650 scale 1: root error 0, maximum link error 5.995204332975845e-15, sampled edge reversals 0.
- logo-orbit 360×280 scale 2: root error 0, maximum link error 4.574118861455645e-14, sampled edge reversals 0.
- logo-pulse 360×280 scale 2: root error 0, maximum link error 7.904787935331115e-14, sampled edge reversals 0.
- logo-peek 360×280 scale 2: root error 0, maximum link error 5.329070518200751e-15, sampled edge reversals 0.

Common final geometry verified exactly at both stage sizes. Inactive swim compared for 600 steps. Pause, seek, repeat, manual swim cancellation and reset checked in bundled simulation. Full browser visual and FPS/CPU tests, complete npm test/build and reference-image pixel comparison have not been performed. The logo lock is the existing rig's original pose.

UI event harness: all 15 choices, three-logo sequence, held final state, starting Play All after logo completion, pause, seek, stop, and Persian label verified. Two logo-specific tests executed through a JavaScript assertion harness (not Node's complete test runner).

## Natural swimming revision v0.3.6

Spiral Approach (4.3 s) uses the analytic tangent of the contracting projected orbit and perspective depth. Depth Approach (3.8 s) uses a bell-first cap proxy, geometric face clipping and foreshortening of the trailing plane. Curious Entrance (4.2 s) adds hesitation, recoil, a curved swim, overshoot and recovery. No organ fades or artificial ribbon growth; all four original chains are retained. Delayed travel direction drives the articulated ribbons, with bounded curvature and exact segment lengths. Common reference-pose hold 350 ms. The cap is an illustrated 2.5D approximation, not a true 3D surface or exact reference-view reconstruction.

Verified against the actual v0.3.5 bundled engine: 6 fixed-step runs at 900x650 (1x) and 360x280 (2x), 240 Hz path sampling, identical terminal poses, zero sampled edge reversals, zero pinned root error, segment length error within floating-point tolerance. Inactive normal swim identical for 600 fixed steps. Three logo-specific test cases executed against bundled modules in a JS assertion harness. Full npm test/build and real browser visual/FPS review are not performed. Numerical tests do not establish visual naturalness.

- logo-orbit 900×650: maximum sample turn 0.0221 rad, travel step 2.077 px, edge reversals 0.
- logo-pulse 900×650: maximum sample turn 0.0010 rad, travel step 0.242 px, edge reversals 0.
- logo-peek 900×650: maximum sample turn 0.0182 rad, travel step 3.610 px, edge reversals 0.
- logo-orbit 360×280: maximum sample turn 0.0221 rad, travel step 0.895 px, edge reversals 0.
- logo-pulse 360×280: maximum sample turn 0.0010 rad, travel step 0.104 px, edge reversals 0.
- logo-peek 360×280: maximum sample turn 0.0182 rad, travel step 1.651 px, edge reversals 0.
