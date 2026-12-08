# Animation Library — four-phase implementation plan

Branch: `feature/animation-library`, based on `feature/living-character` at v0.2.15. All phases stay on this branch; separate reviewable commits, no main merge without approval. No unrelated interaction/personality or visual-effects phase work.

## Phase 1 — Standard and engine contract
- Record the twelve-principle [design standard](animation-principles.md) and this plan in the repository.
- Define clip schema: stable ID, duration, named beats, numeric channel tracks, easing, loop policy, event markers, expression/gesture cues, and metadata; validate finite values, ordered timestamps and recognized channels.
- Define timeline API and ownership contract: play, pause/resume, stop, seek, speed, repeat, state and events; a single active clip in v1, independently composable channels. Explicit stop/replace/manual swim/reference pose wins over animation. No uncontrolled background actions.
- Exit gate: architecture and schema reviewed; implementation contract recorded. Documentation alone does not mean engine is implemented.

## Phase 2 — Animation engine and rig integration
- Implement independent registry, sampler, easing, player, blending, rig adapter and bounded local gesture controls. Use existing 120 Hz fixed step; keep rendering DOM-free.
- Author Wave Hello and Excitement Burst as contrasting proof clips; verify gesture articulation, eye cues, squash/stretch and energetic curved travel with passive ribbon follow-through.
- Keep prior Motion API and feature controls; no changes to original artwork. Release every channel on exit, stop, replacement and exact pose.
- Tests: schema validation, deterministic playback, crossing angle wrap, time scaling, seek/replay, events and loops, cancellation and inactive regression; test root/collar consistency and sampled ribbon edge geometry.
- Exit gate: both proof clips executable through API; prior behavior unchanged with no active clip.

## Phase 3 — Complete authored library
- Expand registry to all 12 listed clips. One independently authored clip module per animation, with distinct beats, curves and secondary action; reusable helpers allowed, no generic parameter-only variants.
- Implement and test each clip against the design standard. Keep clip paths relative and safely scaled to available space. Respect manual interruption and restore expression and feature state.
- Exit gate: all 12 registered, individually callable and tested; no stub or placeholder animation.

| ID | Acting direction |
|---|---|
| wave-hello | Lift one ribbon, two or three friendly waves, asymmetric settle. |
| excitement-burst | Quick compression, explosive curved darts, joyous overshoot, return. |
| happy-dance | Bouncy left-right rhythm with contrasting holds and ribbon sways. |
| double-take | Pass, sudden recognition hold, rapid turn back, attentive settle. |
| panic-escape | Freeze, recoil and gather ribbons, short explosive escape, recover. |
| playful-loop | Fast curved loop with changing head orientation and trailing ribbons. |
| dizzy-spin | Controlled multi-turn, stop, diminishing wobble and recovery. |
| sneaky-approach | Cautious creeping, pause, quick pounce, settle. |
| peekaboo | Partial concealment near a safe stage edge, reveal, hide and pop out; no arbitrary screen teleports. |
| impatient-wiggle | Alternating restless shimmies and short holds, final release. |
| victory-dash | Upward burst, celebratory turn, long glide down. |
| shake-off | Head shake leads a cascading ribbon reaction, damped stop. |

## Phase 4 — Animation Lab and final review
- Expose all 12 animations in a dedicated bilingual Animation Library panel in the existing HTML lab. Each selectable and replayable on the actual mascot, not a mock or static preview.
- Add play, pause/resume, stop, repeat, speed, timeline/progress and replay. Include sequential Play All with a stop control; prevent autonomous movement from competing with previews. Expose neutral reset and keep existing features accessible.
- Run full Node tests and offline build; verify generated index matches sources. Verify all 12 clips at 0.5x, 1x and 1.5x, default and enlarged size, pause/cancel/manual override/resize and completion; record any limits. Real-browser visual review and actual performance checks are mandatory before marking the phase accepted.
- Deliver final generated `index.html`, branch/commit links, list of implemented clips and acceptance/test report. User can see and compare every clip in the final phase without source editing.

## Scope decisions

Keep one active choreography in v1 rather than a general-purpose graph editor or multi-clip compositor; channel blending and clean transitions are still required. Emotive Overlays remains optional/experimental. Collision Avoidance remains deferred. The agreed library is the 12 dynamic acting clips from the most recent shortlist, not the earlier generic 14-emotion list. New clips can be registered without core changes.

## Progress

- Phase 1 documentation: recorded.
- Phase 1 engine schema/contract: design contract recorded above; code pending Phase 2.
- Phase 2: engine and two proof clips implemented; visual review pending.
- Phase 3: all 12 clip modules registered and exercised at three playback speeds; visual review pending.
- Phase 4: inspector implemented; numeric and DOM-harness checks passed. Browser visual/performance and complete Node acceptance pending. See [validation report](animation-validation.md).
