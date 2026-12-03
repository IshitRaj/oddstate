import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

import { fixtureSchema, verificationSchema } from "@oddstate/schema";

const installer = new URL(
  "../scripts/install-oddstate-skill.mts",
  import.meta.url,
);

test("a project-local skill remains usable after moving to an unrelated project", (context) => {
  const directory = mkdtempSync(join(tmpdir(), "oddstate-skill-"));
  context.after(() => rmSync(directory, { recursive: true, force: true }));
  const originalProject = join(directory, "first project");
  const consumerProject = join(directory, "second project");
  mkdirSync(originalProject);
  mkdirSync(consumerProject);

  const skillsDirectory = join(".agents", "skills");
  const installArgs = [fileURLToPath(installer), skillsDirectory];
  const installed = runNode(originalProject, installArgs);
  const originalSkill = join(originalProject, skillsDirectory, "oddstate");
  assert.ok(installed.trimEnd().endsWith(originalSkill));

  const skillFile = new URL("../skills/oddstate/SKILL.md", import.meta.url);
  assert.deepEqual(
    readFileSync(join(originalSkill, "SKILL.md")),
    readFileSync(skillFile),
  );
  const repeated = runNode(originalProject, installArgs, 1);
  assert.match(repeated, /Move the existing path at /);
  assert.ok(repeated.includes(originalSkill));

  mkdirSync(join(consumerProject, skillsDirectory), { recursive: true });
  const skill = join(consumerProject, skillsDirectory, "oddstate");
  renameSync(originalSkill, skill);
  const entry = join(skill, "scripts", "oddstate.mjs");

  const matches: unknown = JSON.parse(
    runNode(consumerProject, [
      entry,
      "search",
      "TextDecoder split chunks",
      "--json",
    ]),
  );
  assert.ok(Array.isArray(matches));
  const [first]: unknown[] = matches;
  assert.ok(first && typeof first === "object" && "id" in first);
  assert.equal(first.id, "utf8-split-sequence");

  const details: unknown = JSON.parse(
    runNode(consumerProject, [entry, "show", first.id, "--json"]),
  );
  assert.ok(details && typeof details === "object" && "fixtures" in details);
  const fixtures = fixtureSchema.array().parse(details.fixtures);
  assert.ok(
    fixtures.some(
      ({ id, format }) => id === "second-chunk" && format === "binary",
    ),
  );

  const evidence: unknown = JSON.parse(
    runNode(consumerProject, [entry, "evidence", "date-only-utc", "--json"]),
  );
  assert.ok(
    evidence && typeof evidence === "object" && "verification" in evidence,
  );
  const verification = verificationSchema.parse(evidence.verification);
  assert.equal(verification.timeZone, "America/Los_Angeles");
  assert.ok(verification.evidence.tzdataVersion);

  const fixtureFile = "split character.bin";
  runNode(consumerProject, [
    entry,
    "fixture",
    first.id,
    "second-chunk",
    "--output",
    fixtureFile,
  ]);
  assert.deepEqual(
    readFileSync(join(consumerProject, fixtureFile)),
    Buffer.from([0x92, 0xa1, 0x42, 0x0a]),
  );
});

test("installer reports usage without a destination", (context) => {
  const directory = mkdtempSync(join(tmpdir(), "oddstate-skill-usage-"));
  context.after(() => rmSync(directory, { recursive: true, force: true }));
  const error = runNode(directory, [fileURLToPath(installer)], 2);
  assert.match(error, /Usage: node scripts\/install-oddstate-skill/);
});

function runNode(cwd: string, args: string[], expectedStatus = 0): string {
  const result = spawnSync(process.execPath, args, {
    cwd,
    encoding: "utf8",
    timeout: 90_000,
  });
  assert.ifError(result.error);
  assert.equal(result.status, expectedStatus, result.stderr);

  if (expectedStatus === 0) {
    assert.equal(result.stderr, "");
    return result.stdout;
  }

  assert.equal(result.stdout, "");
  return result.stderr;
}
