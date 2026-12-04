# Preparing an Oddstate release

Follow the [workspace setup](../CONTRIBUTING.md#getting-started) and have npm,
Git and Python 3 available. The release scripts use `python` on Windows and
`python3` elsewhere.

## Prepare a candidate

For a distribution release, bump both public package versions, the CLI’s
exact workspace dependency on core, and the matching lockfile entry together.
The skill takes its version and corpus from the same build. Website-only
changes can follow the [independent deployment procedure](release.md#deploy-the-website).

```sh
pnpm check
pnpm release:prepare artifacts/release-candidate
pnpm release:smoke artifacts/release-candidate
```

The default output is `artifacts/oddstate-v<version>/`. Use a new output
directory for each preparation. `release:smoke` first runs `release:verify`
against the same directory, then installs both tarballs offline in a fresh
project and tests the skill ZIP.

## Publish after approval

After the PR merges, prepare and smoke-test the final archives from a clean
checkout of the exact merged commit. Confirm that `verification.json` records
that SHA and that the checks on `main` passed. Keep `SHA256SUMS` and
`verification.json` with the exact archives you publish.

1. Publish the verified `@oddstate/core` tarball to npm with public access.
   Install that version by name in a fresh project and check npm’s
   `dist.integrity` against the local tarball.
2. Publish the verified `oddstate` CLI tarball. Repeat the registry check in
   a fresh project and verify the executable and exact core dependency.
3. Create the GitHub release for the tested commit. Attach the skill ZIP,
   `SHA256SUMS` and `verification.json`. Preserve previous releases and tags.

Resolve publication or verification failures before continuing. Use the approved
maintainer publishing process and complete npm authentication in the terminal
or browser.
Keep PR CI read-only and free of publishing credentials.
