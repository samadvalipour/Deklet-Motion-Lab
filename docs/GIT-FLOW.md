# Motion Lab Git Flow

- `main`: approved stable releases only.
- `develop`: active integration baseline; initialized from the validated selected baseline (ef2cea1).
- `feature/*`, `fix/*`: branch from current develop, merge back through reviewed PRs after tests and visual acceptance where relevant.
- `release/*`: branch from develop, validate, merge into main and back into develop; tag stable releases.
- `hotfix/*`: branch from main, merge into main and develop.
- `gh-pages`: deployment only, publish explicitly selected builds; never merge back into source branches.
- `archive/*`: frozen research; `integration/*`: historical or temporary integration work.

## Existing branches
All existing branches are retained. Historical feature branches are snapshots, not starting points for new work. The eight approved research features and rebuilt Dynamic Perspective are present in develop. Eye Tracking, Eye Expressions, Emotive Overlays, Living Character and animation-library research remain excluded from the active baseline. No historical branch should be merged wholesale without review.

## Acceptance
Run `npm test`, `npm run build`, and `git diff --exit-code -- index.html` before integration. Motion changes also require visual review. Do not delete historical branches or force-push shared branches. Use unique feature branch names for new work.
