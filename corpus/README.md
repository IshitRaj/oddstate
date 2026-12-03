# Corpus

Each case lives under `cases/<category-id>/<case-id>/` alongside its fixtures and
reproducer. The category directory uses an ID from `categories.json` and must
match `category` in `case.json`. Case IDs are unique across all categories.
Commands such as `show` and `corpus:verify --case` take the case ID alone.

| File              | Contents                                                                   |
| ----------------- | -------------------------------------------------------------------------- |
| `case.json`       | Metadata, category, related cases, references, compatibility and evidence. |
| `README.md`       | Explanation of the behaviour, observations and application considerations. |
| `fixtures/`       | Case inputs and any expected outputs, each declared in `case.json`.        |
| `verify.test.mts` | Executable assertions using Node's built-in test runner.                   |

## Contribute a case

1. Choose a category from `categories.json`, then copy
   [the case template](templates/example-case) to
   `cases/<category-id>/<case-id>/`. Use the same lowercase kebab-case ID for
   the case directory and metadata `id`. Set `category` to the category
   directory name. Related IDs are optional and may point across categories.
2. Explain the edge case in Markdown. Describe what the specification says,
   what the test observes, and what decisions the application still owns. Cite
   primary specifications, documentation or source data in `references`.
3. Declare at least one input fixture. Give each fixture a unique ID, a role
   (`input` or `expected`) and a distinct lowercase filename. Use `.json` for
   valid JSON, `.txt` for UTF-8 text and `.bin` for arbitrary bytes. For example,
   use `.txt` for intentionally malformed JSON that is still UTF-8. Keep
   fixtures directly in `fixtures/` and resolve paths relative to the test
   file. The template looks up the filename by fixture ID.
4. Write assertions against the actual behaviour with `node:test` and
   `node:assert/strict`. Set `verification.timeZone` when needed. Leave
   `verification.evidence` absent until the selected case passes, then copy the
   returned `verification` object into `case.json`. `compatibility.minimumMajor`
   is the reproducer's Node prerequisite. The evidence records the environment
   that passed, including the UTC date, tzdata version for named-zone cases,
   and a SHA-256 digest of the scenario.

See the [date-only case](cases/dates-and-times/date-only-utc/case.json) for a
complete metadata example and the
[UTF-8 test](cases/text-and-encoding/utf8-split-sequence/verify.test.mts) for
binary fixture usage. The complete contracts are in
[the schema package](../packages/schema/src/index.ts).

Fixture bytes are authoritative. The repository excludes fixture paths from
Prettier and Git text conversion and removes EditorConfig newline and encoding
defaults for them. Use an editor that preserves the fixture's existing bytes
when saving deliberate whitespace, CRLF or a missing final newline.

## Run the checks

Run these commands from the repository root.

```sh
pnpm corpus:validate
pnpm corpus:verify --case date-only-utc
pnpm corpus:verify
pnpm test
```

Structural validation checks every case without executing reproducers. The
selector still checks corpus structure and relationships, then runs only the
chosen reproducer. It allows missing evidence for that case and lets you refresh
changed scenarios one at a time. Structural validation, full verification and
builds require current scenario digests for every recorded run. Full verification runs sequentially and prints one summary and any
failure diagnostics. Both verification modes use the same subprocess rules and
reject empty, skipped, TODO and failing tests.

Use the Node entry point to capture JSON without pnpm's command banner. A
successful selected run prints `{ "caseId": "…", "verification": { … } }`. A
failure exits nonzero, sends diagnostics to stderr and emits no evidence.

```sh
node scripts/corpus/check-corpus.mts --verify --case date-only-utc --json
```

The core and workspace builds require a successful full run and stable inputs
before writing new snapshots. Reproducers should read fixtures and write any
temporary files outside the case directory.

Prefer Node’s built-in APIs and offline reproducers. The CSV case uses a pinned
parser to check a real import. The Fetch case uses a pinned HTTP mock so it can
exercise Node’s global `fetch()` without opening a socket. Both dependencies
are used only by reproducers and are excluded from distributed snapshots.

`verification.evidence` records a historical run. `verification.timeZone`
configures reproducers that need a particular time zone. A successful build
confirms that the current environment passed the tests and carries forward the
stored evidence. The selected JSON command reports the current run. Re-record
evidence after changing a scenario's identity, runtime prerequisite, time zone,
reproducer source, fixture declarations, or fixture bytes. The digest normalises
reproducer line endings and retains exact fixture bytes. Editorial prose and
citation edits can retain the existing evidence.

## Running external contributions

Reproducers are contributor-authored programs. Process separation keeps test
state independent. Reproducers use the running account's filesystem, process
and network permissions. Review the contribution and imported code before running
verification or a build. For unreviewed contributions, use a disposable VM or
container with a low-privilege account, no credentials or host mounts and
restricted network access. Use structural validation for an initial content check.

The verifier gives the child a small environment containing its declared `TZ`
or `Etc/UTC` and any temporary-directory and Windows system variables needed by
the OS. Credentials, shell configuration, PATH and Node configuration inherited
by the parent are excluded from the child environment. Keep secrets out of the
filesystem and runtime account as well.

## Design decisions

JSON holds the machine-readable metadata and Markdown holds prose, so each can
be read with standard tools. Stable IDs make relationships independent of titles.
The schema package handles data shape and types. Repository scripts check file
contents and relationships that depend on the whole corpus. Validation can run
offline without importing verification code. Reference URLs are checked for
format, with source accuracy reviewed during contribution.

The [core build](../packages/core/README.md) turns the verified metadata,
Markdown and fixture contents into a package-local snapshot. Edit the canonical
files here and rebuild core to pick up the change.
