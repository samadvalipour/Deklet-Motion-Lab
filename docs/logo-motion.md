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
