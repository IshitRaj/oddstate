import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { lstatSync, readFileSync, readdirSync } from "node:fs";
import { join, posix, relative, sep } from "node:path";

import cliManifest from "../../packages/cli/package.json" with { type: "json" };
import coreManifest from "../../packages/core/package.json" with { type: "json" };
import {
  createDataModules,
  renderDataModule,
} from "../corpus/build-snapshot.mts";
import { loadCorpus } from "../corpus/load-corpus.mts";
import type { CaseVerification } from "../corpus/verify-cases.mts";
import { corpusRoot, workspace } from "./build-packages.mts";

export const version = coreManifest.version;
assert.equal(
  cliManifest.version,
  version,
  "Release packages must use the same version",
);
export const artifactNames = {
  core: `oddstate-core-${version}.tgz`,
  cli: `oddstate-${version}.tgz`,
  skill: `oddstate-skill-v${version}.zip`,
};
export const evidenceFile = "verification.json";
export const checksumFile = "SHA256SUMS";

type FileRecord = { bytes: number; sha256: string };
type FileInventory = Record<string, FileRecord>;
type PackageManifest = Record<string, unknown>;
export interface Artifact {
  file: string;
  bytes: number;
  sha256: string;
  files: FileInventory;
  manifest: PackageManifest | null;
}

export interface ReleaseEvidence {
  version: string;
  commit: string | null;
  sourceSha256: string;
  cases: CaseVerification[];
  artifacts: Record<keyof typeof artifactNames, Artifact>;
}

export function python(args: string[]): string {
  const executable = process.platform === "win32" ? "python" : "python3";
  return execFileSync(
    executable,
    [join(workspace, "scripts/release/archives.py"), ...args],
    {
      encoding: "utf8",
    },
  );
}

export function digest(data: string | Buffer): string {
  return createHash("sha256").update(data).digest("hex");
}

export function fileRecord(path: string): FileRecord {
  const bytes = readFileSync(path);
  return { bytes: bytes.length, sha256: digest(bytes) };
}

export function fileInventory(root: string, prefix = ""): FileInventory {
  const files: FileInventory = {};
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const path = join(root, entry.name);
    const name = posix.join(prefix, entry.name);
    if (entry.isDirectory()) {
      Object.assign(files, fileInventory(path, name));
    } else if (entry.isFile()) {
      files[name] = fileRecord(path);
    } else {
      throw new Error(`Expected a regular file or directory at ${path}`);
    }
  }
  return files;
}

export function inspectArtifact(directory: string, file: string): Artifact {
  const path = join(directory, file);
  const archive: Pick<Artifact, "files" | "manifest"> = JSON.parse(
    python(["inspect", path]),
  );
  return { file, ...fileRecord(path), ...archive };
}

export function sourceFingerprint(): string {
  const inputs = [
    "LICENSE",
    "NOTICE.md",
    "licenses",
    "package.json",
    "pnpm-lock.yaml",
    "pnpm-workspace.yaml",
    "tsconfig.base.json",
    "corpus/cases",
    "corpus/categories.json",
    "scripts/corpus",
    "scripts/release",
    "skills/oddstate",
    ...["core", "cli", "schema"].flatMap((name) => [
      `packages/${name}/package.json`,
      `packages/${name}/src`,
      `packages/${name}/tsconfig.json`,
    ]),
    "packages/core/README.md",
    "packages/cli/README.md",
  ];
  const files: FileInventory = {};
  for (const key of inputs) {
    const path = join(workspace, key);
    if (lstatSync(path).isDirectory()) {
      Object.assign(files, fileInventory(path, key));
    } else {
      files[key] = fileRecord(path);
    }
  }
  return digest(
    JSON.stringify(
      Object.keys(files)
        .sort()
        .map((name) => [name, files[name]]),
    ),
  );
}

export function checkoutCommit(): string | null {
  const top = spawnSync("git", ["rev-parse", "--show-toplevel"], {
    cwd: workspace,
    encoding: "utf8",
  });
  if (
    top.status !== 0 ||
    relative(workspace, top.stdout.trim().split("/").join(sep)) !== ""
  ) {
    return null;
  }
  const head = spawnSync("git", ["rev-parse", "--verify", "HEAD"], {
    cwd: workspace,
    encoding: "utf8",
  });
  if (head.status !== 0) {
    return null;
  }
  const status = execFileSync("git", ["status", "--porcelain"], {
    cwd: workspace,
    encoding: "utf8",
  });
  return status === "" ? head.stdout.trim() : null;
}

export function checksums(directory: string): string {
  return [...Object.values(artifactNames), evidenceFile]
    .sort()
    .map((name) => `${fileRecord(join(directory, name)).sha256}  ${name}\n`)
    .join("");
}

export function checkArtifacts({
  core,
  cli,
  skill,
}: ReleaseEvidence["artifacts"]): void {
  compareManifest(core.manifest, coreManifest, undefined);
  compareManifest(cli.manifest, cliManifest, { "@oddstate/core": version });
  for (const entry of ["index", "search"]) {
    for (const extension of [".js", ".d.ts"]) {
      assert.ok(
        core.files[`package/dist/${entry}${extension}`],
        `Core entry point missing: ${entry}${extension}`,
      );
    }
  }
  assert.ok(cli.files["package/dist/index.js"], "CLI executable missing");
  const corePrefix = "oddstate/scripts/runtime/node_modules/@oddstate/core";
  const cliPrefix = "oddstate/scripts/runtime";

  for (const [npm, prefix] of [
    [core, corePrefix],
    [cli, cliPrefix],
  ] as const) {
    for (const [path, file] of Object.entries(npm.files)) {
      const runtimePath = path.slice("package/".length);
      if (runtimePath.startsWith("dist/") || runtimePath === "package.json") {
        assert.deepEqual(
          skill.files[`${prefix}/${runtimePath}`],
          file,
          `Skill runtime differs at ${path}`,
        );
      }
    }
  }

  for (const module of createDataModules(loadCorpus(corpusRoot))) {
    const path = `package/dist/${module.filename}.js`;
    assert.equal(
      core.files[path]?.sha256,
      digest(renderDataModule(module)),
      `Packed ${path} differs from the canonical corpus`,
    );
  }
}

function compareManifest(
  actual: PackageManifest | null,
  source: PackageManifest,
  dependencies: Record<string, string> | undefined,
): void {
  assert.ok(actual, "Tarball is missing a package manifest");
  for (const field of [
    "name",
    "version",
    "license",
    "engines",
    "bin",
    "exports",
    "repository",
    "publishConfig",
    "type",
  ]) {
    assert.deepEqual(
      actual[field],
      source[field],
      `Unexpected package manifest field ${field}`,
    );
  }
  assert.deepEqual(
    actual.dependencies,
    dependencies,
    "Unexpected runtime dependencies",
  );
}
