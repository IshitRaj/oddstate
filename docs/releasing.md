# Preparing an Oddstate release

Use Node.js 24 or newer, npm, Git, Python 3 and the pinned pnpm version. On
Windows, the release scripts use `python`. On other platforms, they use
`python3`.

## Prepare a candidate

Bump both public package versions, the CLI’s exact workspace dependency on
core, and the matching lockfile entry together. The skill takes its version
and corpus from the same build.

```sh
pnpm install --frozen-lockfile
pnpm check
pnpm release:prepare
pnpm release:verify
pnpm release:smoke
```

The default output is `artifacts/oddstate-v<version>/`. To prepare another
candidate, pass the same new directory to all three release commands. The
verifier checks the checksums, archive contents and source. The smoke test
installs both tarballs offline in a fresh project and tests the skill ZIP.

Keep `SHA256SUMS` and `verification.json` with the archives. The verification
record includes the fresh case runs, source digest, and Git commit for a clean
checkout. Prepare the final archives from the reviewed release commit, then
verify and smoke test those exact files.

## Publish after approval

Publish the core tarball to npm with public access. Install it by name in a
fresh project before publishing the CLI tarball. Then install the CLI by name
and run it with the core version resolved by npm.

Create the GitHub release for the tested commit. Attach the skill ZIP,
`SHA256SUMS` and `verification.json`. The website points to the npm package
pages and GitHub’s latest published release so a main-branch deployment can
go live while the new artifacts are still being published. [Release notes](release.md)

Keep pull-request CI read-only and give it no publishing credentials. If
using npm trusted publishing, configure it for each package and gate the
publishing job on the approved release commit. [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/)
