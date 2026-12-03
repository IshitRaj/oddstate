import { commandOptions, commands } from "./commands.js";
import type { CommandName } from "./commands.js";

export function commandHelp(command?: CommandName): string {
  if (command === undefined) {
    const descriptions = Object.entries(commands).map(
      ([name, { description }]) => `  ${name.padEnd(12)}${description}`,
    );

    return [
      "Usage",
      "  oddstate <command> [options]",
      "",
      "Commands",
      ...descriptions,
      "",
      "Options",
      "  --json       Print machine-readable output.",
      "  -h, --help   Display help for Oddstate or a command.",
      "",
      "Run oddstate <command> --help for command options.",
    ].join("\n");
  }

  const { usage, description } = commands[command];
  const options: readonly (keyof typeof commandOptions)[] =
    commands[command].options;
  const syntax = [usage];
  const optionLines: string[] = [];

  for (const name of options) {
    const option = commandOptions[name];
    syntax.push(`[${option.argument}]`);
    optionLines.push(`  ${option.argument.padEnd(22)}${option.description}`);
  }

  const lines = [
    "Usage",
    `  oddstate ${syntax.join(" ")} [--json]`,
    "",
    description,
  ];

  if (optionLines.length > 0) {
    lines.push("", ...optionLines);
  }
  if (command === "fixture") {
    lines.push(
      "  --json                Print fixture content as JSON or a file export receipt.",
    );
  }
  if (options.includes("node-major")) {
    lines.push(
      "",
      "Use oddstate evidence <case-id> to see the Node version and environment of the recorded run.",
    );
  }

  return lines.join("\n");
}
