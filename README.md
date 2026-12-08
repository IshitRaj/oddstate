# Oddstate

Oddstate collects software edge cases you can reproduce. Start with a question
like “What happens when a UTF-8 character arrives in two chunks?” Find a case,
run its test, and reuse the original input in your own regression suite.

Each case explains what happens and why. It includes a reproducer, recorded
verification evidence, and any fixtures that help demonstrate the behavior.

Browse cases, read guides, and download fixtures at [oddstate.dev](https://oddstate.dev).

## Use Oddstate

- **From the terminal** for a quick lookup or to save a fixture. Install
  `oddstate` and see the [CLI guide](packages/cli/README.md).
- **From JavaScript or TypeScript** to look up cases and load fixtures in code.
  Install `@oddstate/core` and see the [core guide](packages/core/README.md).
- **From an agent** to find evidence while working on a concrete coding task.
  See the [agent skill setup](docs/agent-skill.md).

The core library and CLI use a bundled corpus snapshot. Once installed, they
work offline.

A task due Jan 15 can show Jan 15 in Kolkata but Jan 14 in Los Angeles.
[Run the date-only regression test](packages/core/README.md#catch-a-date-that-shifts-by-a-day) with the same fixture in both time zones.

## Run the project locally

Follow the [setup instructions](CONTRIBUTING.md#getting-started), then run the
development server from the repository root.

```sh
pnpm dev
```

Open [localhost:3000](http://localhost:3000). The dev command verifies the
corpus and builds core before starting the website.

## Find your way around

| Location                                    | What you’ll find                                                                                    |
| ------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| [`corpus/`](corpus/README.md)               | Cases, fixtures, and the tests that reproduce each case. This is the source for every distribution. |
| [`packages/core/`](packages/core/README.md) | The public library and its compact browser search entry point.                                      |
| [`packages/cli/`](packages/cli/README.md)   | The terminal commands that use core.                                                                |
| [`packages/schema/`](packages/schema/)      | The private workspace package that validates corpus records.                                        |
| [`apps/web/`](apps/web/)                    | The Next.js app. Routes live in `src/app` and shared styles in `src/styles`.                        |
| [`scripts/corpus/`](scripts/corpus/)        | The scripts that validate and verify the corpus and generate snapshots.                             |

## Check a change

`pnpm check` runs formatting, lint, types, tests, corpus verification and the
production build. Use the commands below for focused local checks.

| Command                | When to use it                                                 |
| ---------------------- | -------------------------------------------------------------- |
| `pnpm format`          | Apply Prettier formatting.                                     |
| `pnpm format:check`    | Check formatting without editing files.                        |
| `pnpm lint`            | Run ESLint.                                                    |
| `pnpm typecheck`       | Check TypeScript without running the case reproducers.         |
| `pnpm test`            | Test corpus tooling and the built packages.                    |
| `pnpm corpus:validate` | Check case structure, metadata, and fixtures.                  |
| `pnpm corpus:verify`   | Run the case reproducers. Add `--case <id>` to run one.        |
| `pnpm build`           | Verify the corpus, build the packages, and export the website. |

See the [contribution guide](CONTRIBUTING.md) for a first PR, the
[license notice](NOTICE.md) for reuse terms. See the
[release notes](docs/release.md) for published changes and the
[release runbook](docs/releasing.md) for preparing and verifying artifacts.
