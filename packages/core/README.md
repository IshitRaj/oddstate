# Oddstate core

Use `@oddstate/core` when you want Oddstate’s case records or fixture data in
JavaScript or TypeScript. The library reads from a bundled snapshot. Lookups are
synchronous and work offline.

Browse the cases and guides on the [Oddstate website](https://oddstate.dev).

Install it in a Node.js 24+ project that uses ES modules.

```sh
npm install @oddstate/core
```

## From a question to a test input

A search returns short summaries. Open a case for the explanation, the evidence
from its recorded run, and the list of fixtures you can reuse.

```ts
import { getCase, getFixture, searchCases } from "@oddstate/core";

const results = searchCases("date UTC", { category: "dates-and-times" });
const example = getCase("date-only-utc");
const evidence = example?.verification.evidence;
const input = getFixture("date-only-utc", "date-inputs");
```

If a lookup returns `undefined`, check the case or fixture ID. IDs are exact
and case-sensitive. The fixture’s `file` field gives its original filename.
Its `content` is a string for JSON and text, with the original whitespace
preserved. Binary fixtures return a `Uint8Array`. Each call gives you results
you can modify independently.

### Catch a date that shifts by a day

JavaScript parses a bare date such as `2024-01-15` as midnight UTC. At that
instant it is already Jan 15 in Kolkata and still Jan 14 in Los Angeles.
This task app displays the same due date to everyone. Oddstate’s
[date-only fixture](https://github.com/IshitRaj/oddstate/tree/v0.2.0/corpus/cases/dates-and-times/date-only-utc)
supplies the input.

In a scratch directory with Node.js 24+, save this as `due-date.test.mjs`:

```js
import assert from "node:assert/strict";
import { test } from "node:test";
import { getFixture } from "@oddstate/core";

const formatDueDate = (isoDate) =>
  new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(isoDate));

test("a date-only deadline displays as Jan 15", () => {
  const fixture = getFixture("date-only-utc", "date-inputs");
  assert.equal(typeof fixture?.content, "string", "Oddstate JSON fixture");
  const { dateOnly } = JSON.parse(fixture.content);
  assert.equal(formatDueDate(dateOnly), "Jan 15, 2024");
});
```

```sh
npm install @oddstate/core@0.2.0
TZ=Asia/Kolkata node --test due-date.test.mjs
TZ=America/Los_Angeles node --test due-date.test.mjs
```

Both runs pass. Delete the `timeZone: "UTC",` line and rerun both tests.
Kolkata still passes. Los Angeles fails because the formatter returns
`Jan 14, 2024` instead of `Jan 15, 2024`.

To test your app, replace `formatDueDate` with your due-date formatter and
keep both time zones in your test runs.

## API at a glance

| Function                        | What it returns                                                   |
| ------------------------------- | ----------------------------------------------------------------- |
| `listCategories()`              | Categories in registry order.                                     |
| `listCases(filters?)`           | Summaries in case ID order.                                       |
| `searchCases(query, filters?)`  | Summaries in relevance order.                                     |
| `getCase(id)`                   | Case metadata and Markdown, or `undefined`.                       |
| `getRelatedCases(id)`           | Directly related summaries in the case’s declared order, or `[]`. |
| `getFixture(caseId, fixtureId)` | The fixture descriptor and its content, or `undefined`.           |

A summary includes `id`, `title`, `summary`, and `category`. The full case
adds references, related cases, compatibility, and verification evidence.

`listCases` and `searchCases` accept both `category` and `nodeMajor`. The Node
filter includes cases whose minimum verification major is at or below the
requested major. Check `verification.evidence` for the exact Node version and
environment used in the recorded run. An unknown category returns `[]`.
A `nodeMajor` value outside the positive safe integer range throws a
`RangeError`.

## Search in a browser

Import the search entry point when your UI only needs to show matching cases.
It bundles summaries and search terms. Full explanations, evidence, and
fixture bytes are available through the main entry point.

```ts
import { searchCases } from "@oddstate/core/search";

const results = searchCases("TextDecoder split chunks");
```

Search looks for each distinct query word in the case ID, title, summary,
Markdown, and fixture IDs. It compares lowercase, NFC-normalized whole words.
Punctuation separates words, with code points like `U+FFFD` kept together.
For each word, the strongest field wins. IDs and titles score 3 points,
summaries 2, and Markdown and fixture IDs 1.

If there are no exact matches within the filters, search drops common
connecting words and folds simple plurals and spelling variants. A partial
match can miss one word when at least two words match and one appears in the
ID, title, or summary. Results sort by matched words, then score, then case ID.
Empty or unmatched queries return `[]`.

## Build and verify from a checkout

Run these commands from the repository root.

```sh
pnpm --filter @oddstate/core build
pnpm --filter @oddstate/core test
```

The build verifies the corpus and generates the snapshots in `dist/`.
Those snapshots retain the evidence recorded in the case metadata. Both
entry points ship TypeScript declarations and use standard ES2022 APIs.
The package has zero runtime dependencies.

The package tests exercise the built entry points. The release smoke test
installs the actual tarballs in a fresh npm project and checks strict
TypeScript consumers.

### Measure the browser bundle

After building core, run `node scripts/measure-search-bundle.mts` from the
repository root. It bundles the full and search entries with two synthetic
corpora, runs them without Node globals, and compares their results. Pass
`--before-dist <path>` with an earlier build to compare bundle sizes.

| Cases | Binary bytes per case | Previous gzip bytes | Browser search gzip bytes |
| ----: | --------------------: | ------------------: | ------------------------: |
| 3,000 |                 1,024 |           3,281,129 |                    91,862 |
| 1,000 |                16,384 |          17,381,848 |                    33,442 |

These measurements used the pre-hardening core, Webpack 5.98.0, Next’s
bundled SWC, and Node.js 24.22.3.
