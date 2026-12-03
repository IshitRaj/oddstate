export const commandOptions = {
  category: {
    argument: "--category <id>",
    description: "Filter by category ID.",
    requirement: "requires list or search",
  },
  "node-major": {
    argument: "--node-major <major>",
    description:
      "Include cases whose supported Node verification floor is at or below this major.",
    requirement: "requires list or search",
  },
  output: {
    argument: "--output <file>",
    description:
      "Create a file without replacing an existing path. Also accepts -o.",
    requirement: "requires the fixture command",
  },
};

type CommandOption = keyof typeof commandOptions;

export const commands = {
  list: {
    usage: "list",
    options: ["category", "node-major"],
    description: "List case summaries in ID order.",
  },
  search: {
    usage: "search <query...>",
    options: ["category", "node-major"],
    description: "Find cases by API names, symptoms or fixture IDs.",
  },
  show: {
    usage: "show <case-id>",
    options: [],
    description:
      "Read a case and find its fixtures, references and reproduction instructions.",
  },
  categories: {
    usage: "categories",
    options: [],
    description: "Browse categories and their descriptions.",
  },
  related: {
    usage: "related <case-id>",
    options: [],
    description: "List cases directly related to a case.",
  },
  evidence: {
    usage: "evidence <case-id>",
    options: [],
    description:
      "Read the recorded verification evidence and runtime prerequisites.",
  },
  fixture: {
    usage: "fixture <case-id> <fixture-id>",
    options: ["output"],
    description:
      "Write a fixture to stdout or create a new file. Use show to find fixture IDs.",
  },
} satisfies Record<
  string,
  { usage: string; options: CommandOption[]; description: string }
>;

export type CommandName = keyof typeof commands;

export function isCommandName(name: string): name is CommandName {
  return Object.hasOwn(commands, name);
}

export function optionError(
  command: CommandName | undefined,
  name: string,
): string | undefined {
  if (!isCommandOption(name)) {
    return undefined;
  }

  const options: CommandOption[] =
    command === undefined ? [] : commands[command].options;

  if (options.includes(name)) {
    return undefined;
  }

  return `Option --${name} ${commandOptions[name].requirement}.`;
}

function isCommandOption(name: string): name is CommandOption {
  return Object.hasOwn(commandOptions, name);
}
