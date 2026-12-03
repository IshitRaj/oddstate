import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { readFile, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("two exclusive writers produce one success and one EEXIST error", async (context) => {
  const directory = mkdtempSync(join(tmpdir(), "oddstate-create-"));
  context.after(() => rmSync(directory, { recursive: true, force: true }));
  const file = join(directory, input.name);
  const outcomes = await Promise.allSettled(
    input.writers.map((payload) => writeFile(file, payload, { flag: "wx" })),
  );

  const winners = outcomes.filter(({ status }) => status === "fulfilled");
  assert.equal(winners.length, expected.winners);
  const loser = outcomes.find((outcome) => outcome.status === "rejected");
  assert.ok(loser);
  const error: unknown = loser.reason;
  assert.ok(error instanceof Error && "code" in error);
  assert.equal(error.code, expected.loserCode);
  const winner = outcomes.findIndex(({ status }) => status === "fulfilled");
  assert.equal(await readFile(file, "utf8"), input.writers[winner]);
});
