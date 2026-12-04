# Contributing to Oddstate

Contributions that improve educational content, technical accuracy, fixtures,
tools, interfaces or documentation are welcome. Keep changes focused and
maintainable.

## Getting started

Use Node.js 24 or newer. From the repository root, install the pinned pnpm
version and dependencies.

```sh
npm install --global pnpm@12.23.0
pnpm install --frozen-lockfile
```

Use `pnpm dev` for local website development. Run `pnpm check` for the full
workspace checks before sharing code or corpus changes. For prose-only edits,
check formatting and links locally.

## Workflow

1. Fork the repository if necessary and create a branch from an up-to-date `main`.
2. Implement, review and verify changes locally.
3. Make meaningful commits and open a focused pull request against `main`.
4. Explain what changed, why and how it was tested. Include screenshots for
   visual changes where helpful.

Resolve known problems before pushing. Merge changes into `main` only through
a pull request after required CI checks pass. Discuss substantial features or
architectural changes with maintainers before implementation.

Reviewed changes accumulate on `main`. Leave version changes, website
deployments and publication to the [maintainer release workflow](docs/release.md).

## Guidelines

Read the guidance relevant to your change. Coding agents must follow
[AGENTS.md](AGENTS.md).

- [Corpus workflow](corpus/README.md) and [content standard](docs/content-standard.md).
  Preserve case IDs and fixture bytes, and refresh verification evidence when a
  scenario changes.
- [Design system](docs/design-system.md). Test website changes locally.

Review untrusted reproducers and build scripts before execution. Use an
isolated environment without credentials for unreviewed code. Keep temporary
files and unrelated changes out of pull requests.

Contribute material that you have the rights to share under the
[project licenses](NOTICE.md). Identify any external material and its terms
when you propose a change.
