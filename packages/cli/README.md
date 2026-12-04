# Oddstate CLI

Use `oddstate` to answer a question about a software edge case from your
terminal. Search by API name or symptom, read the case, then save the fixture
you want to use in a test. The CLI works offline after installation.

Browse the cases and guides on the [Oddstate website](https://oddstate.dev).

## Install and try it

Use Node.js 24 or newer. Install the CLI globally to run `oddstate` directly.

```sh
npm install --global oddstate
oddstate --help
```

For a project-local install, run `npm install --save-dev oddstate` and invoke it
with `npm exec -- oddstate`.

Try looking up a UTF-8 character split across two chunks. The last command
writes the original bytes of the second chunk to a new file.

```sh
oddstate search "TextDecoder split chunks"
oddstate show utf8-split-sequence
oddstate evidence utf8-split-sequence
oddstate fixture utf8-split-sequence second-chunk --output chunk.bin
```

## Choose a command

| Command                          | When to use it                                                              |
| -------------------------------- | --------------------------------------------------------------------------- |
| `categories`                     | Find a category ID and see what it covers.                                  |
| `list`                           | Browse case summaries in ID order.                                          |
| `search <query...>`              | Find relevant cases by API name or symptom.                                 |
| `show <case-id>`                 | Read the explanation, find fixtures, and get the reproduction command.      |
| `related <case-id>`              | Follow links to directly related cases.                                     |
| `evidence <case-id>`             | Check the runtime, environment, and any time zone used in the recorded run. |
| `fixture <case-id> <fixture-id>` | Write a fixture to stdout or save it with `--output <path>` or `-o <path>`. |

Run `oddstate <command> --help` for usage. `list` and `search` accept
`--category <id>` and `--node-major <major>`. The Node filter includes cases
whose minimum verification major is at or below the requested major. Use
`evidence` for the actual Node version used in the case.

Case, category, and fixture IDs are case-sensitive. Search joins its arguments
with spaces. Put `--` before a search term that starts with a hyphen.

To run the original reproducer, use the command from `show` in the root of an
Oddstate checkout with workspace dependencies installed. The verifier applies
the environment configured for the case.

## Use the output in scripts

Commands print plain text by default. Use `--json` to get one JSON value
followed by a newline. Diagnostics go to stderr, and help is plain text.

| Command with `--json`       | Output                                                                    |
| --------------------------- | ------------------------------------------------------------------------- |
| `list`, `search`, `related` | An array of case summaries with `id`, `title`, `summary`, and `category`. |
| `categories`                | An array of category records with `id`, `title`, and `description`.       |
| `show`                      | The full case, plus `reproduction` with its test path and command.        |
| `evidence`                  | The case ID, compatibility, and verification.                             |
| `fixture`                   | The fixture descriptor, case ID, `encoding`, and `content`.               |
| `fixture --output <file>`   | A receipt with fixture details, the supplied path, and `byteLength`.      |

A plain `fixture` command streams the original bytes to stdout without adding
a newline. Use `--output` to save a binary fixture. The parent directory must
exist. The command protects existing files and symlinks from overwrites.

Fixture JSON uses `encoding: "utf8"` for JSON and text and
`encoding: "base64"` for binary data.

| Exit code | Meaning                                                      |
| --------- | ------------------------------------------------------------ |
| `0`       | Success, including help and empty results.                   |
| `1`       | An operation failed, such as writing a file or loading core. |
| `2`       | The command, arguments, or options are invalid.              |
| `3`       | The case or fixture ID is unknown.                           |

## Build from a checkout

Run these commands from the repository root.

```sh
pnpm --filter oddstate... build
node packages/cli/dist/index.js --help
pnpm --filter oddstate test
```

The CLI uses [core’s public API](https://github.com/IshitRaj/oddstate/tree/main/packages/core)
for case data, search, and fixtures. It handles arguments, formatting, and file
output in Node.js. The built executable works from any directory. The package
tests exercise it in a temporary project using only the built CLI and core.
