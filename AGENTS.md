# Oddstate

Oddstate is an open source reference for software edge cases, reproducible examples and reusable test fixtures. Build for human maintainers first. Prefer straightforward, reliable implementations over cleverness or speed of generation.

## Working agreement

Read the existing code and relevant documentation before making changes. Follow established conventions and stay within the requested scope.

Read docs/content-standard.md before creating or modifying corpus content.

Preserve existing user changes. Do not reset, discard or overwrite unrelated work. Do not stage, commit, push, create remotes or publish anything without explicit maintainer approval.

Avoid speculative features, unnecessary dependencies and premature abstractions. Keep unresolved architectural decisions reversible and report significant decisions to the maintainer.

## Architecture

Oddstate is a content first TypeScript monorepo managed with pnpm workspaces. The website, library, CLI and agent skill are interfaces to the same versioned corpus.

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

This represents the intended architecture. Some parts are introduced as the product grows. Do not create empty packages or directories simply to match it.

The corpus is the canonical source of content and fixtures. Derive website content, search indexes and machine readable exports from it rather than maintaining separate copies.

Keep shared schemas independent of application code. The core library must remain independent of the website and CLI. The CLI should consume the core API rather than depend on the website. Keep filesystem access out of browser bundles.

Preserve static hosting and browser local interaction where practical. Do not introduce a database, authentication, hosted execution or paid APIs without approval.

Build `apps/web` with a server-first architecture. Pages, layouts and content sections must be Server Components by default so meaningful headings, descriptions, links, illustrations and corpus content render into complete static HTML at build time for SEO, discoverability and fast initial load. Keep `"use client"` strictly on small, focused leaf components that require browser-only behaviour such as interactive demonstrations, search overlays, mobile navigation dialogs or progressive scroll-reveal observers, rather than marking whole sections as client components. Prefer CSS animations where appropriate, and ensure essential content remains visible, legible and usable with JavaScript disabled so client scripts progressively enhance rather than gate rendering.

## Code quality

Use strict TypeScript and preserve the compiler, formatting and linting standards. Prefer standard platform APIs and justify dependencies, unsafe types, assertions and suppression directives.

Use braces for every conditional and loop body. Give multi-step work descriptive names and an explicit order. Use blank lines between distinct operations, such as validation and transformation, and keep closely related statements together. Simple expressions and short callbacks are fine.

Name modules by responsibility. Separate presentation, domain logic and side effects when that clarifies the implementation. Keep cohesive code together and follow existing naming and import conventions.

Use comments to explain invariants, compatibility constraints and performance decisions that the code alone cannot convey. Document public API behavior, return values and meaningful errors concisely.

## Interface development

Read and follow `docs/design-system.md` before implementing or modifying any visual interface. Treat it as the authoritative reference for visual identity, typography, colours and motion.

Use CSS Modules for component styles and plain CSS for global foundations and shared tokens. Do not introduce Tailwind, utility frameworks or prebuilt UI kits without approval.

Follow established components and styling patterns where appropriate. Use semantic HTML, accessible interactions and responsive layouts. Inspect affected interfaces in a real browser at desktop and narrow viewport sizes when possible.

Keep visual decisions that have not been approved open to exploration. Do not silently change established design decisions.

## Content quality

Keep case content, metadata and fixtures in the canonical corpus. Follow the established content schema and verification process as they become available.

Do not invent references, expected results or verification claims. Prefer original specifications and reproducible tests. Distinguish observed behaviour from recommendations and environment specific behaviour. Write concise, natural explanations without filler.

## Verification

Review the actual changes for correctness, readability, maintainability and scope. Run the relevant workspace formatting, lint, type checking, testing and build commands.

Never weaken checks, remove failing tests or suppress errors simply to obtain a passing result.

Report what changed, actual verification outcomes, significant decisions and any limitations. Do not claim verification that was not performed. Leave changes local and uncommitted unless the maintainer explicitly approves otherwise.
