---
name: oddstate
description: Consult Oddstate for concrete edge cases when implementing, debugging, testing or reviewing software boundaries involving dates and time zones, JSON or CSV, Unicode or UTF-8, URLs, Fetch or HTTP headers. Retrieve verified examples and reusable test fixtures when a specific API, symptom or input boundary makes them relevant.
compatibility: Requires Node.js 24 or newer and an installed copy of this skill with its local Oddstate CLI snapshot.
license: MIT. See NOTICE.md for bundled corpus terms.
---

# Oddstate

Search when a plausible edge case could change an implementation, explain a
failure, or warrant a regression test or review finding. Start with the code
and symptoms at hand. Skip routine lookups without a concrete reason.

## Find a case

In the commands below, `oddstate` means
`node "<skill-dir>/scripts/oddstate.mjs"`. Resolve `<skill-dir>` from this
`SKILL.md` and keep the task project's working directory. If the CLI is
unavailable, continue with the project's tests and primary sources.

- Search with a short API name and symptom, such as
  `oddstate search "TextDecoder split chunks" --json`. Inspect the summaries and
  open the most relevant result with `oddstate show <case-id> --json`. Go
  directly to `show` if you already know the case ID.
- If a promising search misses, try a shorter phrase or remove a restrictive
  filter once. An empty result means this snapshot found no match. It says
  nothing about whether the edge case exists.

## Apply the evidence

`show --json` includes the explanation, primary references, fixtures and
verification. Use `oddstate evidence <case-id> --json` if you only need the
verification record. Separate the specification and application advice from
what the recorded run observed. Check the recorded Node version, platform and,
when relevant, the configured time zone and tzdata. The declared minimum
Node major is the project's verification floor.

Use the case to choose a targeted check in the project's own runtime. Cite its
case ID or primary reference when it supports a material decision or finding.
If you need to rerun the original reproducer, `show` gives a command for the
root of a trusted Oddstate checkout with dependencies installed.

## Reuse a fixture

Read the fixture ID and description from `show`, then use
`oddstate fixture <case-id> <fixture-id> --output "<new-file>"` to preserve the
exact bytes. Choose a path in the project's test setup whose parent exists.
The CLI refuses to overwrite an existing file. Use the fixture's expected
output as evidence for the documented scenario and assert the behaviour
required by the project.
