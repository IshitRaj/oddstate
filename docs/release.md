# Oddstate releases

Browse the cases and guides on the [Oddstate website](https://oddstate.dev).

See the [latest published release](https://github.com/IshitRaj/oddstate/releases/latest)
for the skill ZIP and checksums, and the [v0.2.0 notes](release-v0.2.0.md)
for the educational changes.

## v0.1.0 (3 December 2026)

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
