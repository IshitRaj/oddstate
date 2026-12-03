# Oddstate CLI

`oddstate` is an offline CLI for software edge cases and test fixtures. It needs
Node.js 24 or newer. To build the CLI and core from a checkout, run:

```sh
pnpm --filter oddstate... build
node packages/cli/dist/index.js --help
```

The package exposes the `oddstate` executable. The examples below run its built
entry point from the repository root. Use an absolute path to the entry point
when working from another directory.

```sh
node packages/cli/dist/index.js categories
node packages/cli/dist/index.js list --category dates-and-times --node-major 24
node packages/cli/dist/index.js search "line feed" --json
node packages/cli/dist/index.js show utf8-split-sequence
node packages/cli/dist/index.js related date-only-utc
node packages/cli/dist/index.js evidence lord-howe-dst-gap --json
node packages/cli/dist/index.js fixture utf8-split-sequence second-chunk -o chunk.bin
```

## Commands

| Command                          | Purpose                                                          |
| -------------------------------- | ---------------------------------------------------------------- |
| `categories`                     | Browse category IDs, titles and descriptions in registry order.  |
| `list`                           | List case summaries in ID order.                                 |
| `search <query...>`              | Search with core's relevance ordering.                           |
| `show <case-id>`                 | Read the explanation, find fixtures and see how to reproduce.    |
| `related <case-id>`              | List directly related cases in the declared order.               |
| `evidence <case-id>`             | View recorded evidence and runtime prerequisites for the case.   |
| `fixture <case-id> <fixture-id>` | Export a fixture to stdout or to a file with `-o` or `--output`. |

Run `oddstate --help` or `oddstate <command> --help` for usage. `list` and
`search` both accept `--category <id>` and `--node-major <major>`. The Node
filter includes cases whose supported verification floor is at or below the
requested major. It compares the declared floor with the supplied number.
Use `evidence` to see the actual Node version and environment of the recorded
run. The documented behaviour can also occur on versions below the floor.
Case, fixture and category IDs are exact and case-sensitive. Search joins
arguments with spaces. Use `--` before query words that start with `-`.

To run a case, follow the `show` instructions from a checkout with workspace
dependencies installed. The test path and command are relative to the checkout
root. Run the command to apply the case's configured time zone and verifier
environment.

## Output and exit codes

Commands print plain text by default. With `--json`, successful commands emit
one JSON value followed by a newline. Diagnostics go to stderr. Help always
uses plain text.

| Command                     | JSON value                                                            |
| --------------------------- | --------------------------------------------------------------------- |
| `list`, `search`, `related` | Array of `{ id, title, summary, category }` case summaries.           |
| `categories`                | Array of `{ id, title, description }` category records.               |
| `show`                      | Core's full case record plus `reproduction: { testPath, command }`.   |
| `evidence`                  | `{ id, compatibility, verification }` with the original core fields.  |
| `fixture`                   | `{ caseId, id, file, format, role, description, encoding, content }`. |
| `fixture --output <file>`   | `{ caseId, id, file, format, role, description, path, byteLength }`.  |

Fixtures returned as JSON use `encoding: "utf8"` for original JSON and text
strings and `encoding: "base64"` for binary bytes. A file export reports the
path as supplied. Without `--json` or `--output`, `fixture` streams the original
bytes to stdout with no added newline. Redirect binary stdout or use `--output`
or `--json` when running in a terminal. File exports require an existing parent
directory and create a new file exclusively. An occupied path, including a
symbolic link, causes an error.

| Code | Meaning                                                                   |
| ---- | ------------------------------------------------------------------------- |
| `0`  | Success, including help and empty collections. JSON collections use `[]`. |
| `1`  | Operational failure, such as a file or package load error.                |
| `2`  | Invalid command, arguments, options or output mode.                       |
| `3`  | Unknown case or fixture ID.                                               |

## Package boundary

The CLI uses only the [core public API](https://github.com/IshitRaj/oddstate/tree/main/packages/core) for corpus data and
search. Core embeds the validated corpus at build time. The CLI handles argument
parsing, formatting and file I/O with built-in Node APIs. Its runtime works with
the built CLI and core packages from any working directory.

`pnpm --filter oddstate test` builds both packages and tests the built
executable with only their distribution files in a temporary directory.
