# Oddstate

Oddstate is an open source reference for software edge cases, reproducible examples and reusable test fixtures. Build for human maintainers first. Prefer simplicity, reliability and maintainability over cleverness or speed of generation.

## Working agreement

- Understand the existing implementation before making changes. Stay within scope and preserve unrelated work.
- Avoid speculative features, unnecessary dependencies and premature abstractions.
- Work autonomously within the approved scope. Report significant decisions and genuine limitations.
- Do not stage, commit, push, open or merge PRs, publish, deploy or change remotes or remote settings without explicit maintainer approval. Approval may cover an entire defined workflow.

## Development workflow

Develop, experiment, debug and verify locally. Share completed, reviewed work on GitHub.

- Always use a dedicated branch and PR for changes to `main`.
- Complete implementation, critical review and local verification before committing.
- Prefer one coherent commit and one focused PR per task.
- Write short, natural commit messages and PR descriptions.
- Aim for CI to pass on the first run. Investigate failures locally before pushing corrections. Never weaken checks or bypass protections.
- Amend exclusively owned feature branches when authorised, using `--force-with-lease` when necessary. Never rewrite shared history.
- Merge only after required checks pass. Prefer squash merging for focused contributions.

## Architecture

Oddstate is a content-first TypeScript monorepo using pnpm workspaces.

```text
oddstate/
  apps/web/          # Next.js website
  packages/schema/   # Shared data contracts
  packages/core/     # Corpus access and public API
  packages/cli/      # Command line interface
  corpus/            # Cases, fixtures and guides
  skills/oddstate/   # Agent integration
  scripts/           # Validation and generation
  tests/             # Integration tests
  docs/              # Project documentation
```

The corpus is the canonical source for all interfaces. Derive content and search indexes from it so there is one copy to maintain.

Keep schemas independent, core framework-independent and the CLI dependent on the public core API. Keep filesystem access and unnecessary corpus payloads out of browser bundles.

Preserve static hosting. Use Server Components by default and Client Components only for focused browser interactions. Essential content and navigation must remain available without JavaScript.

Do not introduce databases, authentication, hosted execution or paid APIs without approval.

## Engineering quality

Use strict TypeScript, explicit control flow, descriptive names and braces for every conditional and loop body.

Keep related code together, separate distinct operations with blank lines and avoid unnecessarily compressed logic.

Prefer standard platform APIs. Justify dependencies, unsafe types and suppressions. Document public APIs and explain non-obvious invariants.

Follow existing conventions and keep code understandable without access to previous development conversations.

## Design and content

Read the relevant documentation before making changes:

- `docs/design-system.md` for interfaces.
- `docs/content-standard.md` and `corpus/README.md` for corpus work.
- `docs/release.md` for deployment and publication.
- `docs/agent-skill.md` for agent integration.

Prioritise clarity, simplicity and creativity. Use CSS Modules, plain CSS foundations, semantic HTML, responsive layouts and purposeful motion. Avoid generic layouts, unnecessary information and unapproved redesigns. Ask before adding a UI framework.

Write simple, natural English without filler or em dashes. Preserve technical accuracy, stable case IDs, URLs and fixture bytes.

Never invent references, results or verification evidence. Refresh evidence when scenarios change. Distribute only appropriately licensed material.

## Verification

Verify proportionately to the change. Run focused checks during development and relevant repository-wide checks before publication.

Inspect CI requirements locally. Consider supported Node versions, cross-platform paths, line endings and build ordering.

Check affected interfaces at desktop and narrow widths in a real browser when practical.

Test actual packaged artifacts when distribution is affected. Use independent review for substantial changes when practical.

Never remove failing tests, conceal errors or claim verification that was not performed.

## Releases and deployment

Merging a contribution does not imply deployment or publication.

Keep `main` stable and accumulate reviewed contributions for future releases. Do not bump versions for individual contributions unless explicitly requested.

Website deployments and package releases are independent, maintainer-authorised operations. Deploy only reviewed commits.

Batch corpus, library, CLI and skill changes into meaningful versioned releases using `docs/release.md`.

Ensure website documentation accurately reflects what is available in published packages. Preserve existing releases and artifacts.

Perform comprehensive testing locally or through CI. Reserve production checks for deployment verification.

Avoid live crawls, bulk downloads, concurrent testing and repeated performance sweeps. Ordinary deployments should need only a small sequential smoke test, preferably fewer than 10 intentional top-level requests. Account for browser-generated requests and stop on rate limits or security challenges.

## Repository hygiene

Keep temporary files, credentials, experiments and local artifacts out of commits.

Clean up disposable environments, temporary installations and browser processes created during your work. Preserve useful evidence, user files and other agents' work.

Keep relevant documentation accurate without duplicating policies.

## Completion

Review the final diff. Report meaningful changes, actual verification results, limitations and remaining actions concisely.

Leave changes local and uncommitted unless further operations are authorised.
