import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

import { artifactNames, python, version } from "./artifacts.mts";
import { compiler, corpusRoot, workspace } from "./build-packages.mts";

const [target, ...extra] = process.argv.slice(2);
if (extra.length || target?.startsWith("-")) {
  throw new Error("Usage: pnpm release:smoke [artifact-directory]");
}

const artifacts = resolve(
  target ?? join(workspace, "artifacts", `oddstate-v${version}`),
);
execFileSync(
  process.execPath,
  [join(workspace, "scripts/release/verify.mts"), artifacts],
  {
    stdio: "inherit",
  },
);

const project = mkdtempSync(join(tmpdir(), "oddstate-consumer-"));
try {
  smoke(project);
} finally {
  rmSync(project, { recursive: true, force: true });
}

function smoke(project: string): void {
  const npm = findNpmCli();
  const userConfig = join(project, "user.npmrc");
  const globalConfig = join(project, "global.npmrc");
  writeFileSync(userConfig, "");
  writeFileSync(globalConfig, "");

  const env: NodeJS.ProcessEnv = {
    ...process.env,
    npm_config_offline: "true",
    npm_config_audit: "false",
    npm_config_fund: "false",
    npm_config_cache: join(project, "npm-cache"),
    npm_config_userconfig: userConfig,
    npm_config_globalconfig: globalConfig,
  };
  delete env.NODE_PATH;
  delete env.NODE_OPTIONS;

  const options = {
    cwd: project,
    encoding: "utf8" as const,
    env,
    timeout: 120_000,
  };
  const node = (args: string[]) =>
    execFileSync(process.execPath, args, options);

  writeFileSync(
    join(project, "package.json"),
    '{"name":"oddstate-consumer","private":true,"type":"module"}\n',
  );
  const tarballs = [artifactNames.core, artifactNames.cli].map((name) =>
    join(artifacts, name),
  );
  node([npm, "install", ...tarballs]);
  node([npm, "exec", "--", "oddstate", "--help"]);

  const global = join(project, "global");
  node([npm, "install", "--global", "--prefix", global, ...tarballs]);
  if (process.platform === "win32") {
    execFileSync(
      "powershell.exe",
      [
        "-NoProfile",
        "-NonInteractive",
        "-Command",
        "& $env:ODDSTATE_TEST_SHIM categories --json; exit $LASTEXITCODE",
      ],
      {
        ...options,
        env: { ...env, ODDSTATE_TEST_SHIM: join(global, "oddstate.cmd") },
      },
    );
  } else {
    execFileSync(
      join(global, "bin", "oddstate"),
      ["categories", "--json"],
      options,
    );
  }

  copyFileSync(
    join(workspace, "scripts/release/installed-consumer.mjs"),
    join(project, "consumer.mjs"),
  );
  process.stdout.write(node(["consumer.mjs", corpusRoot]));
  writeFileSync(
    join(project, "core-types.mts"),
    `
    import { getCase, getFixture, listCases, listCategories, getRelatedCases, searchCases } from "@oddstate/core";
    import type { CaseFilters, CaseFixture, CaseSummary, Category, EdgeCase, Fixture, Reference, RuntimeCompatibility, Verification } from "@oddstate/core";
    const filters: CaseFilters = { nodeMajor: 24 };
    const full: EdgeCase | undefined = getCase("date-only-utc");
    const compatibility: RuntimeCompatibility | undefined = full?.compatibility;
    const verification: Verification | undefined = full?.verification;
    const references: Reference[] | undefined = full?.references;
    const fixtures: Fixture[] | undefined = full?.fixtures;
    const categories: Category[] = listCategories();
    const summaries: CaseSummary[] = [...listCases(filters), ...getRelatedCases("date-only-utc"), ...searchCases("date UTC")];
    const fixture: CaseFixture | undefined = getFixture("date-only-utc", "date-inputs");
    const content: Uint8Array | undefined = fixture?.format === "binary" ? fixture.content : undefined;
    void [compatibility, verification, references, fixtures, categories, summaries, content];
  `,
  );
  writeFileSync(
    join(project, "search-types.mts"),
    `
    import { searchCases } from "@oddstate/core/search";
    import type { CaseFilters, CaseSummary } from "@oddstate/core/search";
    const filters: CaseFilters = { nodeMajor: 24 };
    const results: CaseSummary[] = searchCases("date UTC", filters);
    void results;
  `,
  );
  node([
    compiler,
    "--strict",
    "--noEmit",
    "--module",
    "NodeNext",
    "--lib",
    "ES2022",
    "core-types.mts",
  ]);
  node([
    compiler,
    "--strict",
    "--noEmit",
    "--module",
    "ESNext",
    "--moduleResolution",
    "Bundler",
    "--lib",
    "ES2022,DOM",
    "search-types.mts",
  ]);

  const skills = join(project, ".agents/skills");
  mkdirSync(skills, { recursive: true });
  python(["unzip", join(artifacts, artifactNames.skill), skills]);
  const wrapper = join(skills, "oddstate/scripts/oddstate.mjs");
  const matches = JSON.parse(
    node([wrapper, "search", "TextDecoder split chunks", "--json"]),
  );
  assert.equal(matches[0].id, "utf8-split-sequence");
  const fixturePath = join(project, "split character.bin");
  node([
    wrapper,
    "fixture",
    "utf8-split-sequence",
    "second-chunk",
    "--output",
    fixturePath,
  ]);
  assert.deepEqual(
    readFileSync(fixturePath),
    readFileSync(
      join(
        corpusRoot,
        "cases/text-and-encoding/utf8-split-sequence/fixtures/second-chunk.bin",
      ),
    ),
  );
  console.log(
    `Offline npm installs, TypeScript NodeNext and Bundler consumers, and skill ZIP passed on ${process.platform}/${process.arch}, ${process.version}.`,
  );
}

function findNpmCli(): string {
  const location = dirname(process.execPath);
  const candidates = [
    join(location, "node_modules/npm/bin/npm-cli.js"),
    join(location, "../lib/node_modules/npm/bin/npm-cli.js"),
  ];
  const npm = candidates.find(existsSync);
  assert.ok(
    npm,
    "Release smoke tests require a Node.js installation that includes npm",
  );
  return npm;
}
