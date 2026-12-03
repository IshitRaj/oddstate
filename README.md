# Oddstate

Oddstate is a reference for software edge cases, with reproducible examples and
reusable test fixtures.

## Local development

Install Node.js 24 or newer and the workspace's pinned pnpm version. Run these
commands from the repository root.

```sh
npm install --global pnpm@12.23.0
pnpm install --frozen-lockfile
pnpm dev
```

`pnpm dev` verifies the corpus and builds core before starting the website. Open
[localhost:3000](http://localhost:3000). The App Router application lives in
`apps/web`, with routes under `src/app`, global CSS under `src/styles`, and CSS
Modules beside the components they style. The `@/` alias resolves to
`apps/web/src/`.

## Verification

| Command                | Purpose                                                        |
| ---------------------- | -------------------------------------------------------------- |
| `pnpm format`          | Apply Prettier formatting.                                     |
| `pnpm format:check`    | Check formatting.                                              |
| `pnpm lint`            | Lint the workspace with ESLint.                                |
| `pnpm typecheck`       | Generate types and check TypeScript without running cases.     |
| `pnpm test`            | Test corpus tooling and the built core and CLI packages.       |
| `pnpm corpus:validate` | Check the corpus structure, metadata and fixtures.             |
| `pnpm corpus:verify`   | Validate and execute all reproducers, or select `--case <id>`. |
| `pnpm build`           | Verify the corpus, build core and CLI, then export the site.   |
| `pnpm check`           | Check formatting, lint, types, tests, corpus and build.        |

## Corpus and package boundaries

The private root package coordinates a pnpm workspace with `apps/*` and
`packages/*`. The shared `tsconfig.base.json` provides strict TypeScript defaults.
The private web app adds the Next.js and DOM settings it needs.

The [corpus](corpus/README.md) is the canonical source for case metadata,
explanations, fixtures and verification tests. Cases are grouped under
`corpus/cases/<category-id>/<case-id>/`. The private `packages/schema`
workspace owns the Zod schemas. Core ships its public TypeScript contracts
with no dependency on the private validator. Node scripts in
`scripts/corpus` load and verify the corpus independently of the web app. The
[core package](packages/core/README.md) builds a portable snapshot from the
verified corpus and exposes a framework-independent TypeScript API. It provides
`@oddstate/core/search` for browser search without fixture payloads.
The [CLI](packages/cli/README.md) uses this API for offline discovery, case
details, verification evidence and fixture exports.
The [agent skill](docs/agent-skill.md) makes that CLI available to Codex and
other Agent Skills-compatible clients through a local installation.

See [Contributing](CONTRIBUTING.md) for the first PR, [Licenses](NOTICE.md) for
reuse terms, and [release notes](docs/release.md).
