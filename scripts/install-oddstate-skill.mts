import { cpSync, lstatSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";

import { assembleSkill } from "./release/assemble-skill.mts";
import { buildPackages } from "./release/build-packages.mts";

const usage =
  "Usage: node scripts/install-oddstate-skill.mts <skills-directory>";
const [skillsDirectory, ...extraArguments] = process.argv.slice(2);

if (skillsDirectory === "--help" && extraArguments.length === 0) {
  console.log(usage);
} else if (
  !skillsDirectory ||
  skillsDirectory.startsWith("-") ||
  extraArguments.length > 0
) {
  console.error(usage);
  process.exitCode = 2;
} else {
  try {
    const destination = await installSkill(resolve(skillsDirectory));
    console.log(`Installed Oddstate skill at ${destination}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`Oddstate skill installation failed. ${message}`);
    process.exitCode = 1;
  }
}

async function installSkill(skillsDirectory: string): Promise<string> {
  const destination = join(skillsDirectory, "oddstate");
  requireUnoccupied(destination);
  mkdirSync(skillsDirectory, { recursive: true });
  const stage = mkdtempSync(join(skillsDirectory, ".oddstate-"));
  try {
    const { cli, core } = await buildPackages(stage, true);
    const skill = join(stage, "oddstate");
    assembleSkill(skill, cli, core);
    try {
      mkdirSync(destination);
    } catch (error) {
      requireUnoccupied(destination);
      throw error;
    }
    try {
      cpSync(skill, destination, { recursive: true });
    } catch (error) {
      rmSync(destination, { recursive: true, force: true });
      throw error;
    }
    return destination;
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

function requireUnoccupied(destination: string): void {
  if (lstatSync(destination, { throwIfNoEntry: false })) {
    throw new Error(
      `Move the existing path at ${destination} before installing.`,
    );
  }
}
