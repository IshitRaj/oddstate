import { cpSync, mkdirSync } from "node:fs";
import { join } from "node:path";

import { copyNotices, workspace } from "./build-packages.mts";

export function assembleSkill(
  destination: string,
  cli: string,
  core: string,
): void {
  const runtime = join(destination, "scripts/runtime");
  mkdirSync(runtime, { recursive: true });
  cpSync(
    join(workspace, "skills/oddstate/SKILL.md"),
    join(destination, "SKILL.md"),
  );
  cpSync(
    join(workspace, "skills/oddstate/scripts/oddstate.mjs"),
    join(destination, "scripts/oddstate.mjs"),
  );
  copyNotices(destination, true);

  copyRuntime(cli, runtime);
  copyRuntime(core, join(runtime, "node_modules/@oddstate/core"));
}

function copyRuntime(source: string, destination: string): void {
  mkdirSync(destination, { recursive: true });
  cpSync(join(source, "package.json"), join(destination, "package.json"));
  cpSync(join(source, "dist"), join(destination, "dist"), { recursive: true });
}
