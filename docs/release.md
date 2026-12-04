# Oddstate releases and deployment

Merge reviewed contributions into `main` through PRs with passing CI.
Website deployment and package publication each require maintainer approval.

The website uses the canonical corpus from its deployed commit. The npm
packages and skill ZIP use their published snapshot. Cases and fixtures on
the website can differ from those in a published release.

## Deploy the website

`git.deploymentEnabled: false` in [vercel.json](../vercel.json) disables
automatic Git-triggered production and preview deployments. Keep the existing
Git connection, production branch, build settings and domains.

1. Pick the full SHA of a reviewed commit on `main` with passing CI. Verify
   the affected pages in its local production export.
2. In the existing Vercel project, open **Deployments → Create Deployment**
   and submit the SHA. Choose the `main` configuration if prompted.
   [Deploy by Git reference](https://vercel.com/docs/git#creating-a-deployment-from-a-git-reference)
3. Confirm that the deployment reports the selected SHA and is ready. If
   Vercel built a preview, promote it to production and confirm the SHA
   again. Check the production domain with a small sequential smoke test.
   [Vercel promotion](https://vercel.com/docs/deployments/promoting-a-deployment)

Website-only improvements can be deployed on their own.

## Publish a versioned release

Batch corpus, core, CLI and skill changes into a meaningful release. Bump
versions as part of that release and publish verified artifacts from its
exact merged commit. [Package and skill release runbook](releasing.md)

## Published releases

Get the skill ZIP and checksums from the
[latest published release](https://github.com/IshitRaj/oddstate/releases/latest).

### v0.2.0 (4 December 2026)

See the [v0.2.0 notes](release-v0.2.0.md) and the
[GitHub release](https://github.com/IshitRaj/oddstate/releases/tag/v0.2.0).

### v0.1.0 (3 December 2026)

The first public release includes 80 verified cases across seven categories and
177 reusable fixtures. The core library, CLI and agent skill bundle the same
corpus snapshot.

- The core library lets JavaScript and TypeScript consumers search cases, read
  recorded evidence and load fixture data. Install with
  `npm install @oddstate/core@0.1.0`. [Core on npm](https://www.npmjs.com/package/@oddstate/core/v/0.1.0)
- The CLI lets you look up cases and export fixture bytes from the terminal.
  Install with `npm install --global oddstate@0.1.0`, then try
  `oddstate search "TextDecoder split chunks"`. [CLI on npm](https://www.npmjs.com/package/oddstate/v/0.1.0)
- The agent skill brings the same offline search and fixture exports to coding
  agents. The GitHub release includes the skill ZIP, `SHA256SUMS` and the
  verification record. [GitHub release](https://github.com/IshitRaj/oddstate/releases/tag/v0.1.0)

All three require Node.js 24 or newer and work offline after installation.
