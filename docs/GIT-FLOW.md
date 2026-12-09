# Motion Lab Git Flow

Permanent branches: `develop` (approved integration), `gh-pages` (manual staging), `main` (stable approved source).

All new work starts from current develop on `feature/*`, `fix/*`, `refactor/*`, `experiment/*`, or `docs/*`. No direct development on develop or main. Merge via PR only after tests and explicit feature approval. Keep all branches, including rejected and historical work. Never force-push shared branches.

Staging is manual: publish the built output from an exact develop commit to gh-pages and record its full source SHA. After visual approval and successful CI, promote exactly that source snapshot to main, preserving main history. Never merge gh-pages into main. Do not automatically publish or promote. If develop advances, approval remains tied to the staged SHA.

Historical feature, archive and integration branches are retained, not new development bases. Animation research and rejected features remain excluded. No release branch is required for routine work.

Run npm test, npm run build and git diff --exit-code -- index.html before integration. Motion changes require visual review. Main and develop should require PRs and passing CI; disable automatic branch deletion in repository settings.
