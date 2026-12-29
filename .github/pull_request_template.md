<!--
Release PR (develop into main): title it vX.Y.Z, for example v1.1.0. That title is the release
version; nothing in the code needs bumping. The GitHub release notes are generated from the commits.
-->

## What does this PR do?
<!-- Brief description of the changes -->

## Type of change
- [ ] Bug fix
- [ ] New feature
- [ ] Refactor / code improvement
- [ ] Dependency updates
- [ ] Documentation
- [ ] CI / DevOps
- [ ] Other: <!-- describe -->

## Checklist
- [ ] Tests added or updated, and all checks pass
- [ ] Matching changes: replayed against the recorded traces, or tested on a real train
- [ ] Mobile layout checked, in light and dark mode (for website changes)
- [ ] Location data is still never logged or stored
- [ ] NS calls still go through the shared cache (no new per-user upstream calls)
- [ ] No secrets, credentials or personal infrastructure details committed
- [ ] README updated (if needed)
