import { execFileSync } from "node:child_process";
import {
  cpSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  chmodSync,
} from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

import { buildSnapshot } from "../corpus/build-snapshot.mts";

export const workspace = fileURLToPath(new URL("../../", import.meta.url));
export const corpusRoot = join(workspace, "corpus");
export const compiler = join(workspace, "node_modules/typescript/bin/tsc");

export async function buildPackages(stage: string, quiet = false) {
  const core = stagePackage("core", stage);
  const cli = stagePackage("cli", stage);

  // Compile against the declarations emitted in this build, even if the checkout
  // has an older or incomplete dist directory.
  const verification = await buildSnapshot(
    corpusRoot,
    join(core, "dist"),
    quiet,
  );
  execFileSync(
    process.execPath,
    [
      compiler,
      "--project",
      join(workspace, "packages/core/tsconfig.json"),
      "--outDir",
      join(core, "dist"),
    ],
    { stdio: quiet ? "pipe" : "inherit" },
  );

  const cliConfig = join(stage, "tsconfig.cli.json");
  writeFileSync(
    cliConfig,
    JSON.stringify({
      extends: join(workspace, "packages/cli/tsconfig.json"),
      compilerOptions: {
        outDir: join(cli, "dist"),
        paths: { "@oddstate/core": [join(core, "dist/index.d.ts")] },
        typeRoots: [join(workspace, "node_modules/@types")],
      },
    }),
  );
  execFileSync(process.execPath, [compiler, "--project", cliConfig], {
    stdio: quiet ? "pipe" : "inherit",
  });
  chmodSync(join(cli, "dist/index.js"), 0o755);

  return { core, cli, verification };
}

function stagePackage(name: "core" | "cli", stage: string): string {
  const source = join(workspace, "packages", name);
  const destination = join(stage, "packages", name);
  mkdirSync(destination, { recursive: true });
  const manifest: Record<string, unknown> = JSON.parse(
    readFileSync(join(source, "package.json"), "utf8"),
  );
  // Workspace lifecycle scripts refer to source and are unnecessary in the archives.
  delete manifest.scripts;
  writeFileSync(
    join(destination, "package.json"),
    JSON.stringify(manifest, null, 2) + "\n",
  );
  cpSync(join(source, "README.md"), join(destination, "README.md"));
  copyNotices(destination, name === "core");
  return destination;
}

export function copyNotices(destination: string, withCorpus: boolean): void {
  const files = withCorpus ? ["LICENSE", "NOTICE.md", "licenses"] : ["LICENSE"];
  for (const file of files) {
    cpSync(join(workspace, file), join(destination, file), { recursive: true });
  }
}
