# Oddstate core

`@oddstate/core` is an ESM library that provides synchronous access to a snapshot
of the Oddstate corpus. It requires Node.js 24 or newer for Node consumers.
Build it from the repository root with `pnpm --filter @oddstate/core build`.

```ts
import { getCase, getFixture, searchCases } from "@oddstate/core";

const results = searchCases("date UTC", { category: "dates-and-times" });
const edgeCase = getCase("date-only-utc");
const evidence = edgeCase?.verification.evidence;
const fixture = getFixture("date-only-utc", "date-inputs");
```

## API

| Function                        | Result                                                          |
| ------------------------------- | --------------------------------------------------------------- |
| `getCase(id)`                   | Full case metadata and `markdown`, or `undefined`.              |
| `listCategories()`              | Categories in registry order.                                   |
| `listCases(filters?)`           | Case summaries ordered by ID.                                   |
| `searchCases(query, filters?)`  | Case summaries in relevance order.                              |
| `getRelatedCases(id)`           | Directly related case summaries in the declared order, or `[]`. |
| `getFixture(caseId, fixtureId)` | A fixture descriptor with its `content`, or `undefined`.        |

Summaries include `id`, `title`, `summary` and `category`. Use the full case for
references, fixture descriptors, compatibility prerequisites and recorded
verification evidence. Case and fixture IDs are exact and case-sensitive. A
fixture's `file` is its original filename. JSON and text fixture contents are
strings with the original whitespace. Binary fixtures return `Uint8Array`.
Results can be modified independently of subsequent calls.

`listCases` and `searchCases` accept `category` and `nodeMajor` filters and apply
both when supplied. `nodeMajor` selects cases whose supported verification
floor is at or below the supplied major. `verification.evidence` identifies
the Node version and environment of the recorded run. A `nodeMajor` outside
the positive safe integer range throws `RangeError`. An unknown category yields
an empty list.

## Search

Use the browser-focused entry point when you only need search.

```ts
import { searchCases } from "@oddstate/core/search";

const results = searchCases("date UTC", { category: "dates-and-times" });
```

This entry loads case summaries, the Node major filter and generated search
terms. Whole case records, Markdown source, verification evidence and fixture
payloads stay in the full core entry. The full entry builds its search index on
the first search.

Search first looks for every distinct query word across the case ID, title,
summary, Markdown and fixture IDs. It compares lowercase, NFC-normalised
whole words. Punctuation separates words, with code points such as `U+FFFD`
kept together. The strongest field for each word contributes 3 points for the
case ID or title, 2 for the summary, and 1 for Markdown or a fixture ID.

When no case matches exactly within the selected filters, search drops common
question and connecting words and folds simple plurals and common spellings
such as `normalization` and `normalisation`. A partial result may miss one
word if at least two words match and one appears in a case ID, title or
summary. Results are ordered by the number of matched words, then field
score, then ascending case ID. A query without searchable words or matches
returns `[]`. Search does not use fuzzy spelling correction or semantic
matching.

## Build and package boundaries

The build uses the repository's existing loader and verifier to check every
case in the current environment before generating the JavaScript snapshots in
`dist`. The snapshots carry forward the evidence stored in case metadata.
Full core embeds Markdown, original JSON and text, and base64-encoded binary
bytes. Runtime imports stay inside the built package and work independently of
the application's directory and framework.
The library targets ES2022 and uses the standard `structuredClone` and `atob`
APIs. The package includes its own TypeScript declarations for both entry
points and has no runtime dependencies.

`pnpm --filter @oddstate/core test` builds the package, type-checks consumers
against its exported declarations, and exercises the distribution through its
package entry point. The workspace release smoke test installs the actual
tarballs in a fresh npm project and checks strict TypeScript consumers.

## Browser bundle measurement

Build core, then run `node scripts/measure-search-bundle.mts` from the workspace
root. The script compares the full and browser entries on two seeded synthetic
corpora using the installed Webpack and SWC versions. It runs both generated
bundles without Node globals and compares their search results. To measure a
previous implementation, pass `--before-dist <path>` with its built core
directory.

| Cases | Binary bytes per case | Previous gzip bytes | Browser entry gzip bytes |
| ----: | --------------------: | ------------------: | -----------------------: |
| 3,000 |                 1,024 |           3,281,129 |                   91,862 |
| 1,000 |                16,384 |          17,381,848 |                   33,442 |

Measurements used the pre-hardening core, Webpack 5.98.0 and Next's bundled SWC
on Node 24.22.3. They measure bundle size and result equivalence in a JS context.
