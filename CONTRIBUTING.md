# Contributing to Oddstate

Use Node.js 24 or newer. From the repository root, install the pinned pnpm
version and dependencies.

```sh
npm install --global pnpm@12.23.0
pnpm install --frozen-lockfile
pnpm check
```

For a website change, `pnpm dev` builds core and starts Next.js locally. For a
corpus change, follow the [case workflow](corpus/README.md) and
[content standard](docs/content-standard.md). Run the selected case during
development, record new evidence when the scenario changes, and preserve
fixture bytes. Include the relevant issue or case IDs and test results in
your pull request.

Reproducers and build scripts can execute code from the checkout. Review
external contributions before running them locally. Use a disposable
environment without credentials for changes you have yet to review.

Contribute material that you have the rights to share under the
[project licenses](NOTICE.md). Identify any external material and its terms
when you propose a change.
