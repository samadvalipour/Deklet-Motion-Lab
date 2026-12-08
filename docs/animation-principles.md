# Deklet animation design standard

Status: project standard for the Animation Library. The following are the classical twelve principles formalized by Frank Thomas and Ollie Johnston in *The Illusion of Life: Disney Animation* (1981), followed by our own application and acceptance criteria. These are not claimed to be an official Pixar production specification.

| Principle | Required application in Deklet |
|---|---|
| Squash and Stretch | Express force with restrained head squash/stretch; preserve perceived volume, silhouette and attached roots. Do not change the authored mascot assets. |
| Anticipation | Establish intention in gaze and pose before major impulses; short sharp preparation for surprise, longer for deliberate actions. |
| Staging | Make the principal action legible at normal desktop size; subordinate eyes, ribbons and overlays to that action. |
| Straight Ahead and Pose to Pose | Author meaningful key poses, then use the procedural solver for continuous overlapping ribbon motion. |
| Follow Through and Overlapping Action | Head leads; distal ribbons lag, overshoot and settle. No hard freezing of ribbons when a clip ends. |
| Slow In and Slow Out | Use purpose-built acceleration/deceleration curves, not uniform interpolation for every action. |
| Arcs | Use curved paths for turns, jumps and loops; avoid accidental sharp corners in velocity. |
| Secondary Action | Eyes and selected ribbons reinforce the principal motion without competing with it. |
| Timing | Contrast holds, quick accents and longer recoveries. Use clip-specific timing and preserve readable poses. |
| Exaggeration | Make emotional peaks unmistakable without tearing the rig or permanently distorting the mascot. |
| Solid Drawing | Maintain consistent volume, perspective, eye placement, ribbon attachment and visual identity in the 2.5D rig. |
| Appeal | Prioritize clear silhouettes, lively rhythm, intentional asymmetry and charm over noise and ornament. |

## Choreography contract

Every clip has a concise acting intent, a duration, named beats, a distinctive silhouette, authored movement curves, secondary action and an exit/settle strategy. A typical one-shot uses setup, anticipation, accented action, overshoot and recovery; this is a guide, not a fixed timing formula. A double take should read differently from a panic escape. A wave should look like a gesture, not a global oscillation.

- Use local relative offsets and angles; never encode a fixed screen destination in a reusable clip. Scale travel to available stage space.
- Keep original head/eyes/ribbons/palette. Four original ribbon roots and hidden collars must follow the same head transform; retain continuous constraints and taper.
- Separate artistic controls from simulation. Authored head and expression tracks drive a rig adapter; ribbon gestures use local influence targets, not arbitrary teleportation of nodes.
- Keep automatic blink, gaze, soft-body and breathing compatible; explicitly define temporary ownership of affected channels and restore prior settings without losing user edits. Suspend autonomous travel during a clip.
- Use deterministic simulation time. Pause freezes timeline and physics; speed changes clip time; stop/cancel/replacement releases ownership with a bounded blend. Reference pose overrides everything and clears clip state.
- Easing and arcs must preserve position continuity; avoid snap at joins, including angle wrap and loop seams.
- No GIFs, video playback, remote dependencies, duplicated mascot images or per-clip changes to core engine.
- Inspect at default and enlarged scale, at normal and slow playback, and in more than one palette. Verify head/ribbon attachment, no abrupt jumps, no persistent residual pose and clear emotional readability.
- Quantitative gate: finite state, deterministic sampling, bounded deformation, no sampled ribbon-edge reversal, root/collar transform consistency within floating-point tolerance, no regression when inactive. Existing tolerances are a baseline; record any exceptions. Browser visual approval is a separate gate; passing numeric tests is not proof of expressive acting.

## Clip design sheet (required for each clip)

ID and bilingual name; purpose; duration and beat list; key poses and timing; position/rotation/stretch/eye/ribbon channels; entry and exit pose; motion envelope; cancellation behavior; applicable principles; tests and visual-review checklist.

## References

- Frank Thomas and Ollie Johnston, *The Illusion of Life: Disney Animation*, 1981.
- Arlington Museum of Art, [The Twelve Principles of Animation](https://arlingtonmuseum.org/explore-more/the-twelve-principles-of-animation).
