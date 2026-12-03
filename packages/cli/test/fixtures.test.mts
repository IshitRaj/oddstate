import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";

import { getFixture } from "@oddstate/core";

import { isolatedCli } from "./run-cli.mts";

const { directory, executable, run, json } = isolatedCli();
const textFixture = ["form-query-repeated-keys", "raw-query"];
const jsonFixture = ["json-integer-precision", "number-literals"];
const binaryFixture = ["utf8-split-sequence", "second-chunk"];

test("stdout preserves original text, JSON literals and binary bytes", () => {
  for (const [caseId, fixtureId] of [textFixture, jsonFixture, binaryFixture]) {
    assert.ok(caseId && fixtureId);
    const fixture = getFixture(caseId, fixtureId);
    assert.ok(fixture);
    const { stdout } = run(["fixture", caseId, fixtureId]);
    if (typeof fixture.content === "string") {
      assert.equal(stdout.toString("utf8"), fixture.content);
    } else {
      assert.deepEqual(stdout, Buffer.from(fixture.content));
    }
  }
  assert.match(
    run(["fixture", ...jsonFixture]).stdout.toString("utf8"),
    /9007199254740993,/,
  );
  assert.deepEqual(
    run(["fixture", ...binaryFixture]).stdout,
    Buffer.from([0x92, 0xa1, 0x42, 0x0a]),
  );
  const query = run(["fixture", ...textFixture]).stdout.toString("utf8");
  assert.deepEqual(new URLSearchParams(query).getAll("tag"), [
    "red tea",
    "red+tea",
    "green",
  ]);
});

test("fixture JSON contains the descriptor, encoding and original payload", () => {
  for (const [caseId, fixtureId] of [textFixture, jsonFixture, binaryFixture]) {
    assert.ok(caseId && fixtureId);
    const fixture = getFixture(caseId, fixtureId);
    assert.ok(fixture);
    const { content, ...descriptor } = fixture;
    const result = json(["fixture", caseId, fixtureId]);
    if (typeof content === "string") {
      assert.deepEqual(result, {
        caseId,
        ...descriptor,
        encoding: "utf8",
        content,
      });
    } else {
      const encoded = Buffer.from(content).toString("base64");
      assert.deepEqual(result, {
        caseId,
        ...descriptor,
        encoding: "base64",
        content: encoded,
      });
    }
  }
});

test("file exports preserve bytes and produce a JSON receipt or human confirmation", () => {
  const path = "fixture copy.txt";
  const fixture = getFixture("form-query-repeated-keys", "raw-query");
  assert.ok(fixture && typeof fixture.content === "string");
  const { content, ...descriptor } = fixture;
  assert.deepEqual(json(["fixture", ...textFixture, "-o", path]), {
    caseId: "form-query-repeated-keys",
    ...descriptor,
    path,
    byteLength: Buffer.byteLength(content),
  });
  assert.equal(readFileSync(join(directory, path), "utf8"), content);

  const binaryPath = join(directory, "copy.bin");
  assert.match(
    run(["fixture", ...binaryFixture, "--output", binaryPath]).stdout.toString(
      "utf8",
    ),
    /Wrote 4 bytes/,
  );
  assert.deepEqual(
    readFileSync(binaryPath),
    Buffer.from([0x92, 0xa1, 0x42, 0x0a]),
  );

  const jsonPath = join(directory, "copy.json");
  run(["fixture", ...jsonFixture, "--output", jsonPath]);
  assert.deepEqual(
    readFileSync(jsonPath),
    run(["fixture", ...jsonFixture]).stdout,
  );
});

test("existing paths and symlinks are protected from fixture exports", () => {
  const path = join(directory, "existing.txt");
  writeFileSync(path, "original\n");
  assert.match(
    run(["fixture", ...textFixture, "--output", path, "--json"], 1).stderr,
    /already exists/,
  );
  assert.equal(readFileSync(path, "utf8"), "original\n");

  const absentTarget = join(directory, "absent-target");
  const link = join(directory, "existing-link");
  symlinkSync(absentTarget, link, "junction");
  assert.match(
    run(["fixture", ...binaryFixture, "--output", link], 1).stderr,
    /already exists/,
  );
  assert.ok(lstatSync(link).isSymbolicLink());
  assert.equal(existsSync(absentTarget), false);
});

test("failed exports return errors and do not create unrelated files or directories", () => {
  const missing = "absent-folder/copy.txt";
  assert.match(
    run(["fixture", ...textFixture, "--output", missing], 1).stderr,
    /Could not create "absent-folder\/copy.txt"/,
  );
  assert.equal(existsSync(join(directory, "absent-folder")), false);

  const folder = join(directory, "existing-folder");
  mkdirSync(folder);
  assert.match(
    run(["fixture", ...textFixture, "--output", folder], 1).stderr,
    /already exists|Could not create/,
  );
  assert.ok(lstatSync(folder).isDirectory());

  const destination = join(directory, "unknown.txt");
  assert.match(
    run(
      ["fixture", "missing-case", "missing-fixture", "--output", destination],
      3,
    ).stderr,
    /Case "missing-case" was not found/,
  );
  assert.match(
    run(
      ["fixture", "date-only-utc", "missing-fixture", "--output", destination],
      3,
    ).stderr,
    /Fixture "missing-fixture" was not found/,
  );
  assert.equal(existsSync(destination), false);

  assert.match(
    run(["fixture", ...textFixture, "--output="], 2).stderr,
    /requires a file path/,
  );
  assert.match(
    run(
      ["fixture", ...textFixture, "-o", destination, "--output", destination],
      2,
    ).stderr,
    /specified more than once/,
  );
  assert.equal(existsSync(destination), false);
});

test("a failed write removes the incomplete export and leaves stdout empty", () => {
  const preloader = pathToFileURL(join(directory, "fail-fixture-write.mjs"));
  writeFileSync(
    preloader,
    `
    import fs from "node:fs";
    import { syncBuiltinESMExports } from "node:module";

    const writeFile = fs.writeFileSync;
    fs.writeFileSync = (file, content, options) => {
      if (typeof file === "number") {
        writeFile(file, "partial fixture");
        throw new Error("Simulated write failure");
      }
      writeFile(file, content, options);
    };
    syncBuiltinESMExports();
  `,
  );

  const destination = join(directory, "interrupted.txt");
  const args = [
    "--import",
    preloader.href,
    executable,
    "fixture",
    ...textFixture,
    "--output",
    destination,
    "--json",
  ];
  const result = spawnSync(process.execPath, args, {
    cwd: directory,
    encoding: "utf8",
    timeout: 10_000,
  });

  assert.ifError(result.error);
  assert.equal(result.status, 1, result.stderr);
  assert.equal(result.stdout, "");
  assert.match(result.stderr, /Could not write.*Simulated write failure/);
  assert.equal(existsSync(destination), false);
});
