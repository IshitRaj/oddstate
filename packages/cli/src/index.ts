#!/usr/bin/env node
import type { CaseFixture } from "@oddstate/core";

import { parseInvocation, UsageError } from "./arguments.js";
import type { Command } from "./arguments.js";
import { writeNewFile } from "./fixture-file.js";
import { commandHelp } from "./help.js";
import {
  writeCase,
  writeCaseSummaries,
  writeCategories,
  writeEvidence,
  writeJson,
} from "./output.js";

type Core = typeof import("@oddstate/core");

class NotFoundError extends Error {}

process.stdout.on("error", (error) => {
  process.exitCode = 1;

  // A pipeline consumer can close stdout early, such as head after its last line.
  if (!("code" in error) || error.code !== "EPIPE") {
    process.stderr.write(
      `oddstate: Could not write to stdout. ${error.message}\n`,
    );
  }
});

try {
  const invocation = parseInvocation(process.argv.slice(2));

  if (invocation.name === "help") {
    process.stdout.write(`${commandHelp(invocation.topic)}\n`);
  } else {
    // Keep help available before core is built or when its snapshot cannot load.
    const core = await import("@oddstate/core");
    runCommand(invocation, core);
  }
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`oddstate: ${message}\n`);
  process.exitCode = 1;

  if (error instanceof UsageError) {
    process.stderr.write("Run oddstate --help for usage.\n");
    process.exitCode = 2;
  } else if (error instanceof NotFoundError) {
    process.exitCode = 3;
  }
}

function runCommand(command: Command, core: Core) {
  const { json } = command;

  switch (command.name) {
    case "list":
      writeCaseSummaries(core.listCases(command.filters), json);
      break;
    case "search":
      writeCaseSummaries(
        core.searchCases(command.query, command.filters),
        json,
        "No cases found. Try fewer words, an API name or broader filters.",
      );
      break;
    case "categories":
      writeCategories(core.listCategories(), json);
      break;
    case "show":
      writeCase(requireCase(core, command.caseId), json);
      break;
    case "related":
      requireCase(core, command.caseId);
      writeCaseSummaries(
        core.getRelatedCases(command.caseId),
        json,
        "No related cases found.",
      );
      break;
    case "evidence":
      writeEvidence(requireCase(core, command.caseId), json);
      break;
    case "fixture": {
      const { caseId, fixtureId, output } = command;
      const fixture = core.getFixture(caseId, fixtureId);

      if (!fixture) {
        requireCase(core, caseId);
        throw new NotFoundError(
          `Fixture ${JSON.stringify(fixtureId)} was not found in case ${JSON.stringify(caseId)}. Run oddstate show ${caseId} for fixture IDs.`,
        );
      }

      exportFixture(fixture, caseId, output, json);
      break;
    }
  }
}

function requireCase(core: Core, id: string) {
  const edgeCase = core.getCase(id);

  if (!edgeCase) {
    throw new NotFoundError(
      `Case ${JSON.stringify(id)} was not found. Run oddstate list for case IDs.`,
    );
  }

  return edgeCase;
}

function exportFixture(
  fixture: CaseFixture,
  caseId: string,
  output: string | undefined,
  json: boolean,
) {
  const { content, ...descriptor } = fixture;

  if (output !== undefined) {
    writeNewFile(output, content);

    const byteLength =
      typeof content === "string"
        ? Buffer.byteLength(content)
        : content.byteLength;

    if (json) {
      writeJson({ caseId, ...descriptor, path: output, byteLength });
    } else {
      process.stdout.write(
        `Wrote ${byteLength} bytes to ${JSON.stringify(output)}.\n`,
      );
    }

    return;
  }

  if (json) {
    if (typeof content === "string") {
      writeJson({ caseId, ...descriptor, encoding: "utf8", content });
    } else {
      writeJson({
        caseId,
        ...descriptor,
        encoding: "base64",
        content: Buffer.from(content).toString("base64"),
      });
    }

    return;
  }

  if (fixture.format === "binary" && process.stdout.isTTY) {
    throw new UsageError(
      "Binary fixture output requires --output, --json, or a redirected stdout.",
    );
  }

  process.stdout.write(content);
}
