import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";

import { assembleSkill } from "./assemble-skill.mts";
import {
  artifactNames,
  checkArtifacts,
  checkoutCommit,
  checksumFile,
  checksums,
  evidenceFile,
  fileInventory,
  inspectArtifact,
  python,
  sourceFingerprint,
  version,
} from "./artifacts.mts";
import type { ReleaseEvidence } from "./artifacts.mts";
import { buildPackages, workspace } from "./build-packages.mts";

const [target, ...extra] = process.argv.slice(2);
if (extra.length || target?.startsWith("-")) {
  throw new Error("Usage: pnpm release:prepare [artifact-directory]");
}

const destination = resolve(
  target ?? join(workspace, "artifacts", `oddstate-v${version}`),
);
assert.ok(
  !existsSync(destination),
  `Choose a new artifact directory. Already exists: ${destination}`,
);
mkdirSync(dirname(destination), { recursive: true });
const scratch = mkdtempSync(join(dirname(destination), ".oddstate-release-"));
try {
  const sourceSha256 = sourceFingerprint();
  const commit = checkoutCommit();
  const output = join(scratch, "output");
  mkdirSync(output);

  const { core, cli, verification } = await buildPackages(scratch);
  writeFileSync(
    join(scratch, "pnpm-workspace.yaml"),
    'packages:\n  - "packages/*"\n',
  );
  const root = JSON.parse(
    readFileSync(join(workspace, "package.json"), "utf8"),
  );
  writeFileSync(
    join(scratch, "package.json"),
    JSON.stringify({
      name: "oddstate-release",
      private: true,
      packageManager: root.packageManager,
    }),
  );
  const expectedCore = fileInventory(core, "package");
  const expectedCli = fileInventory(cli, "package");
  pack(core, output);
  pack(cli, output);

  const coreArtifact = inspectArtifact(output, artifactNames.core);
  const cliArtifact = inspectArtifact(output, artifactNames.cli);
  for (const [expected, artifact] of [
    [expectedCore, coreArtifact],
    [expectedCli, cliArtifact],
  ] as const) {
    const actual = { ...artifact.files };
    delete expected["package/package.json"];
    delete actual["package/package.json"];
    assert.deepEqual(
      actual,
      expected,
      `Packed files differ from the fresh build for ${artifact.file}`,
    );
  }

  // Use the packed manifests verbatim in the skill, including pnpm's version rewrite.
  const skill = join(scratch, "oddstate");
  assembleSkill(skill, cli, core);
  for (const [path, filename] of [
    ["scripts/runtime/package.json", artifactNames.cli],
    [
      "scripts/runtime/node_modules/@oddstate/core/package.json",
      artifactNames.core,
    ],
  ] as const) {
    writeFileSync(
      join(skill, path),
      python(["manifest", join(output, filename)]),
    );
  }
  python(["zip", skill, join(output, artifactNames.skill)]);
  const skillArtifact = inspectArtifact(output, artifactNames.skill);
  assert.deepEqual(
    skillArtifact.files,
    fileInventory(skill, "oddstate"),
    "Packed skill differs from the fresh build",
  );

  const evidence: ReleaseEvidence = {
    version,
    commit,
    sourceSha256,
    cases: verification,
    artifacts: { core: coreArtifact, cli: cliArtifact, skill: skillArtifact },
  };
  checkArtifacts(evidence.artifacts);
  assert.equal(
    sourceFingerprint(),
    sourceSha256,
    "Release inputs changed during preparation",
  );
  assert.equal(
    checkoutCommit(),
    commit,
    "Checkout identity changed during preparation",
  );
  writeFileSync(
    join(output, evidenceFile),
    JSON.stringify(evidence, null, 2) + "\n",
  );
  writeFileSync(join(output, checksumFile), checksums(output));
  assert.ok(
    !existsSync(destination),
    `Artifact directory appeared during preparation: ${destination}`,
  );
  renameSync(output, destination);
  console.log(`Prepared Oddstate v${version} at ${destination}`);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}

function pack(directory: string, output: string): void {
  const pnpm = process.env.npm_execpath;
  assert.ok(pnpm, "Run package preparation through pnpm release:prepare");
  const args = ["pack", "--pack-destination", output];
  if (/\.[cm]?js$/iu.test(pnpm)) {
    execFileSync(process.execPath, [pnpm, ...args], {
      cwd: directory,
      stdio: "inherit",
    });
  } else {
    execFileSync(pnpm, args, { cwd: directory, stdio: "inherit" });
  }
}
