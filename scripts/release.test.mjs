// Run with: node --test 'scripts/*.test.mjs'
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { checkReleaseSource, checkReleaseTitle, compareVersions, formatReleaseNotes, latestVersion, parseReleaseTitle } from './release.mjs'

test('parseReleaseTitle reads vX.Y.Z', () => {
  assert.equal(parseReleaseTitle('v1.15.2'), '1.15.2')
  assert.equal(parseReleaseTitle('  v2.0.10 '), '2.0.10')
  assert.equal(parseReleaseTitle('v0.0.1'), '0.0.1')
})

test('parseReleaseTitle rejects anything else', () => {
  for (const title of ['1.15.2', 'v1.15', 'v1.15.2-rc.1', 'v01.2.3', 'Release v1.15.2', 'v1.15.2 (#542)', '', null, undefined]) {
    assert.equal(parseReleaseTitle(title), null, String(title))
  }
})

test('compareVersions compares numerically, not as text', () => {
  assert.ok(compareVersions('1.10.0', '1.9.9') > 0)
  assert.ok(compareVersions('1.15.1', '1.15.2') < 0)
  assert.equal(compareVersions('2.0.0', '2.0.0'), 0)
})

test('latestVersion picks the highest vX.Y.Z tag and ignores others', () => {
  assert.equal(latestVersion(['v1.9.0', 'v1.15.1', 'v1.10.0', 'nightly', 'v2.0.0-rc.1']), '1.15.1')
  assert.equal(latestVersion([]), null)
})

test('checkReleaseTitle accepts a higher version', () => {
  assert.deepEqual(checkReleaseTitle('v1.16.0', ['v1.15.1']), { ok: true, version: '1.16.0' })
  assert.deepEqual(checkReleaseTitle('v0.1.0', []), { ok: true, version: '0.1.0' })
})

test('checkReleaseTitle treats the existing v0.0.0 tag as the latest release', () => {
  assert.deepEqual(checkReleaseTitle('v1.0.0', ['v0.0.0']), { ok: true, version: '1.0.0' })
  assert.match(checkReleaseTitle('v0.0.0', ['v0.0.0']).error, /not higher than the latest release v0\.0\.0/)
})

test('checkReleaseTitle rejects a bad title, an existing or a lower version', () => {
  assert.match(checkReleaseTitle('Bump deps', ['v1.15.1']).error, /not a release version/)
  assert.match(checkReleaseTitle('v1.15.1', ['v1.15.1']).error, /not higher than the latest release v1\.15\.1/)
  assert.match(checkReleaseTitle('v1.14.9', ['v1.15.1']).error, /not higher/)
})

test('checkReleaseSource accepts only develop', () => {
  assert.deepEqual(checkReleaseSource('develop'), { ok: true })
  for (const ref of ['feature/forms', 'main', 'dependabot/npm_and_yarn/develop/minor-patch-1', 'Develop', '']) {
    assert.match(checkReleaseSource(ref).error, /Release PRs come from develop/, ref)
  }
})

test('formatReleaseNotes splits changes from dependency updates', () => {
  const notes = formatReleaseNotes([
    'feat(forms): add loan equipment form (#530)',
    'build(deps): bump the actions-minor-patch group with 2 updates (#537)',
    'build(version): version bump for patch release v1.15.1',
    'fix(admin): keep filters after reload',
    'chore(deps-dev): bump vitest from 5.1.1 to 5.1.2 (#538)',
    "Merge branch 'main' into develop",
    '',
  ])
  assert.equal(notes, [
    '## Changes',
    '- feat(forms): add loan equipment form (#530)',
    '- fix(admin): keep filters after reload',
    '',
    '## Dependency updates',
    '- build(deps): bump the actions-minor-patch group with 2 updates (#537)',
    '- chore(deps-dev): bump vitest from 5.1.1 to 5.1.2 (#538)',
  ].join('\n'))
})

test('formatReleaseNotes files Dependabot chore(deps) bumps and leaves out PR merges', () => {
  const notes = formatReleaseNotes([
    'feat(public-site): use the new TU/e campus photos as fixed page headers',
    'chore(deps): bump the minor-patch group across 1 directory with 13 updates',
    'Merge pull request #21 from PimVanLeeuwen/dependabot/npm_and_yarn/develop/minor-patch-6aae9bc8d7',
    'Bump org.mariadb.jdbc:mariadb-java-client from 3.5.6 to 3.5.7 in /backend',
  ])
  assert.equal(notes, [
    '## Changes',
    '- feat(public-site): use the new TU/e campus photos as fixed page headers',
    '',
    '## Dependency updates',
    '- chore(deps): bump the minor-patch group across 1 directory with 13 updates',
    '- Bump org.mariadb.jdbc:mariadb-java-client from 3.5.6 to 3.5.7 in /backend',
  ].join('\n'))
})

test('formatReleaseNotes leaves out empty sections', () => {
  assert.equal(formatReleaseNotes(['build(deps): bump x (#1)']), '## Dependency updates\n- build(deps): bump x (#1)')
  assert.equal(formatReleaseNotes(['build(version): version bump']), 'No changes listed.')
})
