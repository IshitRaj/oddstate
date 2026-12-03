import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import {
  createTestCorpus,
  exampleCategory,
  exampleMetadata,
  recordTestScenario,
  writeJson,
  writeTestCase,
} from "./corpus-test-data.mts";

test("verification requires real passing tests and applies the case time zone", (context) => {
  const root = createTestCorpus(context);

  const emptyCase = writeTestCase(root, "empty-case");
  writeFileSync(join(emptyCase, "verify.test.mts"), "export {};\n");

  const failedCase = writeTestCase(root, "failed-case");
  writeFileSync(
    join(failedCase, "verify.test.mts"),
    `
    import { test } from "node:test";
    test("failed assertion", () => { throw new Error("Example failure"); });
  `,
  );

  const earlyExit = writeTestCase(root, "early-exit-case");
  writeFileSync(join(earlyExit, "verify.test.mts"), "process.exit(0);\n");

  const focused = writeTestCase(root, "focused-case");
  writeFileSync(
    join(focused, "verify.test.mts"),
    `
    import { test } from "node:test";
    test.only("focused assertion", () => {});
    test("other assertion", () => { throw new Error("Focus must not mask a failure"); });
  `,
  );

  const unfinishedCase = writeTestCase(root, "unfinished-case");
  writeFileSync(
    join(unfinishedCase, "verify.test.mts"),
    `
    import { test } from "node:test";
    test("a passing test alone is insufficient", () => {});
    test.skip("skipped assertion", () => {});
    test.todo("unfinished assertion");
  `,
  );

  const metadata = exampleMetadata("zone-case");
  metadata.verification.timeZone = "America/Los_Angeles";
  metadata.verification.evidence.tzdataVersion = "2026e";
  const zoneCase = writeTestCase(root, "zone-case", metadata);
  writeFileSync(
    join(zoneCase, "verify.test.mts"),
    `
    import assert from "node:assert/strict";
    import { test } from "node:test";
    test("uses Los Angeles time", () => {
      assert.equal(process.env.TZ, "America/Los_Angeles");
      assert.equal(process.env.ODDSTATE_TEST_SECRET, undefined);
      assert.equal(process.env.NODE_OPTIONS, undefined);
      assert.equal(process.env.NODE_PATH, undefined);
      assert.equal(new Date("2024-01-15T00:00:00").getTimezoneOffset(), 480);
      console.log("Successful child stdout should be quiet");
    });
  `,
  );

  for (const directory of [
    emptyCase,
    failedCase,
    earlyExit,
    focused,
    unfinishedCase,
    zoneCase,
  ]) {
    recordTestScenario(directory);
  }

  const loader = new URL("../scripts/corpus/load-corpus.mts", import.meta.url);
  const verifier = new URL(
    "../scripts/corpus/verify-cases.mts",
    import.meta.url,
  );
  const entryPoint = join(root, "verify.mts");
  writeFileSync(
    entryPoint,
    `
    import assert from "node:assert/strict";
    import { loadCorpus } from ${JSON.stringify(loader.href)};
    import { verifyCases } from ${JSON.stringify(verifier.href)};
    const { cases } = loadCorpus(process.argv[2]);
    const env = process.env;
    process.env = new Proxy(env, {
      set(target, key, value) { assert.notEqual(key, "TZ"); return Reflect.set(target, key, value); },
      deleteProperty(target, key) { assert.notEqual(key, "TZ"); return Reflect.deleteProperty(target, key); },
    });
    const results = await verifyCases(cases);
    assert.equal(process.env.TZ, "Asia/Kolkata");
    assert.equal(process.env.ODDSTATE_TEST_SECRET, "fake-secret-for-test");
    process.exitCode = results.length === cases.length ? 0 : 1;
  `,
  );

  const env: NodeJS.ProcessEnv = {
    ...process.env,
    TZ: "Asia/Kolkata",
    ODDSTATE_TEST_SECRET: "fake-secret-for-test",
    NODE_OPTIONS: "--no-warnings",
    NODE_PATH: root,
  };
  // Run a fresh test runner outside the parent test process's reporting context.
  delete env.NODE_TEST_CONTEXT;
  const result = spawnSync(process.execPath, [entryPoint, root], {
    encoding: "utf8",
    env,
    timeout: 20_000,
  });

  assert.ifError(result.error);
  assert.equal(result.status, 1, result.stderr);
  assert.match(result.stderr, /Example failure/);
  assert.match(result.stderr, /Focus must not mask a failure/);
  assert.match(result.stdout, /^Verified 1 of 6 cases on Node .+\.\n$/);
  assert.doesNotMatch(result.stdout + result.stderr, /Successful child stdout/);
  for (const id of [
    "early-exit-case",
    "empty-case",
    "failed-case",
    "focused-case",
    "unfinished-case",
  ]) {
    assert.ok(
      result.stderr.includes(
        `${join(root, "cases", exampleCategory.id, id, "verify.test.mts")} (Etc/UTC): Verification requires`,
      ),
    );
  }
});

test("selected verification runs only the requested draft and emits evidence only on success", (context) => {
  const root = createTestCorpus(context);
  const selected = writeTestCase(root, "selected-case");
  const metadata = exampleMetadata("selected-case");
  writeJson(join(selected, "case.json"), {
    ...metadata,
    verification: { timeZone: "Etc/UTC" },
  });
  const testFile = join(selected, "verify.test.mts");
  writeFileSync(
    testFile,
    `
    import assert from "node:assert/strict";
    import { test } from "node:test";
    test("uses the declared environment", () => {
      assert.equal(process.env.TZ, "Etc/UTC");
      assert.equal(process.env.ODDSTATE_TEST_SECRET, undefined);
      console.log("child diagnostics belong to the child");
    });
  `,
  );
  writeTestCase(root, "unselected-case");

  const checker = fileURLToPath(
    new URL("../scripts/corpus/check-corpus.mts", import.meta.url),
  );
  const args = [
    checker,
    "--root",
    root,
    "--verify",
    "--case",
    metadata.id,
    "--json",
  ];
  const options = {
    encoding: "utf8" as const,
    env: {
      ...process.env,
      ODDSTATE_TEST_SECRET: "fake-secret-for-test",
      TZ: "Asia/Kolkata",
    },
    timeout: 20_000,
  };
  const startDate = new Date().toISOString().slice(0, 10);
  const success = spawnSync(process.execPath, args, options);
  const endDate = new Date().toISOString().slice(0, 10);
  assert.ifError(success.error);
  assert.equal(success.status, 0, success.stderr);
  assert.equal(success.stderr, "");
  const receipt: unknown = JSON.parse(success.stdout);
  assert.ok(
    receipt && typeof receipt === "object" && "verification" in receipt,
  );
  const { verification } = receipt;
  assert.ok(
    verification &&
      typeof verification === "object" &&
      "evidence" in verification,
  );
  const { evidence } = verification;
  assert.ok(
    evidence &&
      typeof evidence === "object" &&
      "date" in evidence &&
      "scenarioHash" in evidence,
  );
  assert.match(String(evidence.scenarioHash), /^[0-9a-f]{64}$/);
  assert.ok(evidence.date === startDate || evidence.date === endDate);
  assert.deepEqual(receipt, {
    caseId: "selected-case",
    verification: {
      timeZone: "Etc/UTC",
      evidence: {
        date: evidence.date,
        nodeVersion: process.versions.node,
        platform: process.platform,
        architecture: process.arch,
        tzdataVersion: process.versions.tz,
        scenarioHash: evidence.scenarioHash,
      },
    },
  });

  writeFileSync(testFile, "process.exit(0);\n");
  const failure = spawnSync(process.execPath, args, options);
  assert.ifError(failure.error);
  assert.equal(failure.status, 1, failure.stderr);
  assert.equal(failure.stdout, "");
  assert.match(failure.stderr, /at least one passing test/);
});
