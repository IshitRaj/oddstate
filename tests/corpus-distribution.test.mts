import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { verificationSchema } from "@oddstate/schema";

import {
  exampleCategory,
  exampleMetadata,
  recordTestScenario,
  writeJson,
  writeTestCase,
} from "./corpus-test-data.mts";

const workspace = new URL("../", import.meta.url);
const checker = fileURLToPath(
  new URL("scripts/corpus/check-corpus.mts", workspace),
);
const generator = fileURLToPath(
  new URL("scripts/corpus/generate-core-data.mts", workspace),
);

test("authoritative fixture bytes survive formatting, Git filters, verification, generation and CLI exports", (context) => {
  const project = mkdtempSync(join(tmpdir(), "oddstate-distribution-"));
  context.after(() => rmSync(project, { recursive: true, force: true }));
  const root = join(project, "corpus");
  mkdirSync(root);
  writeJson(join(root, "categories.json"), [exampleCategory]);

  const fixtures = [
    {
      id: "input",
      file: "input.json",
      format: "json",
      bytes: Buffer.from(
        '{\r\n  "id" :   9007199254740993,\r\n  "empty" : []\r\n}',
      ),
    },
    {
      id: "lines",
      file: "lines.txt",
      format: "text",
      bytes: Buffer.from("first line  \r\nsecond line\t\r\n"),
    },
    {
      id: "chunk",
      file: "chunk.bin",
      format: "binary",
      bytes: Buffer.from([0, 0xff, 13, 10, 0x80]),
    },
  ] as const;
  const metadata = exampleMetadata("byte-policy");
  metadata.fixtures = fixtures.map(({ id, file, format }) => ({
    id,
    file,
    format,
    role: "input",
    description: "Exact fixture bytes.",
  }));
  const casePath = writeTestCase(root, metadata.id, metadata);
  const metadataPath = join(casePath, "case.json");
  writeJson(metadataPath, { ...metadata, verification: {} });

  const assertions: string[] = [];
  for (const { file, bytes } of fixtures) {
    writeFileSync(join(casePath, "fixtures", file), bytes);
    assertions.push(
      `assert.deepEqual(readFileSync(new URL(${JSON.stringify(`./fixtures/${file}`)}, import.meta.url)), Buffer.from(${JSON.stringify(bytes.toString("base64"))}, "base64"));`,
    );
  }
  writeFileSync(
    join(casePath, "verify.test.mts"),
    `
    import assert from "node:assert/strict";
    import { readFileSync } from "node:fs";
    import { test } from "node:test";
    test("preserves bytes", () => { ${assertions.join("\n")} });
  `,
  );

  const run = (command: string, args: string[], status = 0) => {
    const result = spawnSync(command, args, { cwd: project, timeout: 20_000 });
    assert.ifError(result.error);
    assert.equal(result.status, status, result.stderr.toString());
    return result;
  };

  for (const name of [".prettierignore", ".gitattributes", ".editorconfig"]) {
    cpSync(new URL(name, workspace), join(project, name));
  }
  const require = createRequire(import.meta.url);
  const prettier = join(
    dirname(require.resolve("prettier/package.json")),
    "bin",
    "prettier.cjs",
  );
  run(process.execPath, [prettier, "--write", "corpus/**/*"]);
  run("git", ["init", "-q"]);
  for (const { file, bytes } of fixtures) {
    const name = `corpus/cases/${metadata.category}/${metadata.id}/fixtures/${file}`;
    assert.deepEqual(readFileSync(join(project, name)), bytes);
    const original = run("git", ["hash-object", "--no-filters", name]).stdout;
    for (const mode of ["true", "input"]) {
      const filtered = run("git", [
        "-c",
        `core.autocrlf=${mode}`,
        "hash-object",
        "--path",
        name,
        name,
      ]).stdout;
      assert.deepEqual(filtered, original);
    }
  }

  const draft = run(process.execPath, [checker, "--root", root], 1);
  assert.match(draft.stderr.toString(), /verification\.evidence/);
  const verify = [
    checker,
    "--root",
    root,
    "--verify",
    "--case",
    metadata.id,
    "--json",
  ];
  const receipt: unknown = JSON.parse(
    run(process.execPath, verify).stdout.toString(),
  );
  assert.ok(
    receipt &&
      typeof receipt === "object" &&
      "verification" in receipt &&
      "caseId" in receipt,
  );
  assert.equal(receipt.caseId, metadata.id);
  const verification = verificationSchema.parse(receipt.verification);
  assert.equal(verification.evidence.nodeVersion, process.versions.node);
  assert.equal(verification.evidence.architecture, process.arch);
  assert.equal(verification.evidence.platform, process.platform);
  writeJson(metadataPath, { ...metadata, verification });
  run(process.execPath, [checker, "--root", root]);

  // Use a deliberately different recorded environment to catch accidental replacement by a build.
  const recordedVerification = metadata.verification;
  assert.notDeepEqual(recordedVerification, verification);
  recordTestScenario(casePath, metadata);

  run(process.execPath, [checker, "--root", root]);
  for (const name of ["cli", "core"]) {
    const installed = join(
      project,
      "node_modules",
      name === "core" ? "@oddstate/core" : "oddstate",
    );
    mkdirSync(installed, { recursive: true });
    for (const file of ["dist", "package.json"]) {
      cpSync(
        new URL(`packages/${name}/${file}`, workspace),
        join(installed, file),
        { recursive: true },
      );
    }
  }
  const core = join(project, "node_modules", "@oddstate", "core", "dist");
  const cli = join(project, "node_modules", "oddstate", "dist", "index.js");
  const generate = [generator, "--root", root, "--out-dir", core];
  run(process.execPath, generate);

  const evidence = run(process.execPath, [
    cli,
    "evidence",
    metadata.id,
    "--json",
  ]);
  assert.deepEqual(JSON.parse(evidence.stdout.toString()), {
    id: metadata.id,
    compatibility: metadata.compatibility,
    verification: recordedVerification,
  });

  for (const { id, file, bytes } of fixtures) {
    const args = [cli, "fixture", metadata.id, id];
    assert.deepEqual(run(process.execPath, args).stdout, bytes);
    run(process.execPath, [...args, "--output", file]);
    assert.deepEqual(readFileSync(join(project, file)), bytes);
    const envelope: unknown = JSON.parse(
      run(process.execPath, [...args, "--json"]).stdout.toString(),
    );
    assert.ok(
      envelope &&
        typeof envelope === "object" &&
        "content" in envelope &&
        "encoding" in envelope,
    );
    assert.equal(envelope.encoding, file.endsWith(".bin") ? "base64" : "utf8");
    assert.ok(typeof envelope.content === "string");
    assert.deepEqual(Buffer.from(envelope.content, envelope.encoding), bytes);
    assert.deepEqual(readFileSync(join(casePath, "fixtures", file)), bytes);
  }

  const artifacts = ["corpus-data.js", "search-data.js"];
  const previous = artifacts.map((file) => readFileSync(join(core, file)));
  writeFileSync(
    join(casePath, "fixtures", "input.json"),
    '{"id":9007199254740993,"empty":[]}\n',
  );
  const stale = run(process.execPath, [checker, "--root", root], 1);
  assert.match(stale.stderr.toString(), /Scenario changed/);
  assert.equal(run(process.execPath, verify, 1).stdout.length, 0);
  assert.match(
    run(process.execPath, generate, 1).stderr.toString(),
    /Scenario changed/,
  );
  assert.deepEqual(
    artifacts.map((file) => readFileSync(join(core, file))),
    previous,
  );

  recordTestScenario(casePath, metadata);
  assert.match(
    run(process.execPath, generate, 1).stderr.toString(),
    /requires all corpus reproducers to pass/,
  );
  assert.deepEqual(
    artifacts.map((file) => readFileSync(join(core, file))),
    previous,
  );

  const absent = join(project, "failed-build");
  run(process.execPath, [generator, "--root", root, "--out-dir", absent], 1);
  assert.equal(existsSync(absent), false);

  writeFileSync(
    join(casePath, "verify.test.mts"),
    `
    import { writeFileSync } from "node:fs";
    import { test } from "node:test";
    test("accidentally changes an input", () => {
      writeFileSync(new URL("./fixtures/input.json", import.meta.url), "{}\\n");
    });
  `,
  );
  recordTestScenario(casePath, metadata);
  const changed = run(process.execPath, generate, 1);
  assert.match(changed.stderr.toString(), /Corpus changed during verification/);
  assert.deepEqual(
    artifacts.map((file) => readFileSync(join(core, file))),
    previous,
  );
});
