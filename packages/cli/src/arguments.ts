import { parseArgs } from "node:util";

import type { CaseFilters } from "@oddstate/core";

import { isCommandName, optionError } from "./commands.js";
import type { CommandName } from "./commands.js";

export class UsageError extends Error {}

export type Command = { json: boolean } & (
  | { name: "list"; filters: CaseFilters }
  | { name: "search"; filters: CaseFilters; query: string }
  | { name: "categories" }
  | { name: "show" | "related" | "evidence"; caseId: string }
  | {
      name: "fixture";
      caseId: string;
      fixtureId: string;
      output: string | undefined;
    }
);

export function parseInvocation(
  args: string[],
): Command | { name: "help"; topic?: CommandName } {
  const { positionals, values, tokens } = readArguments(args);
  const [name, ...operands] = positionals;

  if (name !== undefined && !isCommandName(name)) {
    throw new UsageError(`Unknown command ${JSON.stringify(name)}.`);
  }

  const seenOptions = new Set<string>();

  for (const token of tokens) {
    if (token.kind !== "option") {
      continue;
    }

    if (seenOptions.has(token.name)) {
      throw new UsageError(
        `Option --${token.name} was specified more than once.`,
      );
    }

    seenOptions.add(token.name);

    const error = optionError(name, token.name);

    if (error) {
      throw new UsageError(error);
    }
  }

  if (name === undefined) {
    if (args.length === 0 || values.help) {
      return { name: "help" };
    }

    throw new UsageError("A command is required.");
  }

  if (values.help) {
    return { name: "help", topic: name };
  }

  const json = values.json ?? false;

  switch (name) {
    case "list": {
      if (operands.length !== 0) {
        throw new UsageError("list takes no positional arguments.");
      }

      const filters = readFilters(values.category, values["node-major"]);

      return { name, json, filters };
    }
    case "categories":
      if (operands.length !== 0) {
        throw new UsageError("categories takes no positional arguments.");
      }

      return { name, json };
    case "search": {
      const query = operands.join(" ");

      if (query.trim() === "") {
        throw new UsageError("search requires a non-empty query.");
      }

      const filters = readFilters(values.category, values["node-major"]);

      return { name, json, query, filters };
    }
    case "show":
    case "related":
    case "evidence": {
      const [caseId] = operands;

      if (!caseId?.trim() || operands.length !== 1) {
        throw new UsageError(`${name} requires exactly one case ID.`);
      }

      return { name, json, caseId };
    }
    case "fixture": {
      const [caseId, fixtureId] = operands;

      if (!caseId?.trim() || !fixtureId?.trim() || operands.length !== 2) {
        throw new UsageError("fixture requires a case ID and a fixture ID.");
      }

      if (values.output === "") {
        throw new UsageError("--output requires a file path.");
      }

      return { name, json, caseId, fixtureId, output: values.output };
    }
  }
}

function readArguments(args: string[]) {
  try {
    return parseArgs({
      args,
      options: {
        help: { type: "boolean", short: "h" },
        json: { type: "boolean" },
        category: { type: "string" },
        "node-major": { type: "string" },
        output: { type: "string", short: "o" },
      },
      allowPositionals: true,
      tokens: true,
    });
  } catch (error) {
    if (!(error instanceof Error)) {
      throw error;
    }

    throw new UsageError(error.message, { cause: error });
  }
}

function readFilters(
  category: string | undefined,
  major: string | undefined,
): CaseFilters {
  const filters: CaseFilters = {};

  if (category !== undefined) {
    if (!category.trim()) {
      throw new UsageError("--category requires a category ID.");
    }

    filters.category = category;
  }

  if (major !== undefined) {
    const nodeMajor = Number(major);

    if (
      !/^\d+$/.test(major) ||
      !Number.isSafeInteger(nodeMajor) ||
      nodeMajor < 1
    ) {
      throw new UsageError("--node-major requires a positive safe integer.");
    }

    filters.nodeMajor = nodeMajor;
  }

  return filters;
}
