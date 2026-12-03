import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("an otherwise idle process only waits for the referenced timer", () => {
  const program = readFileSync(
    new URL("./fixtures/child.txt", import.meta.url),
    "utf8",
  );
  for (const mode of ["ref", "unref"] as const) {
    const result = spawnSync(
      process.execPath,
      ["-e", program, "--", mode, String(input.delayMs), input.message],
      {
        encoding: "utf8",
        timeout: 5_000,
      },
    );
    assert.ifError(result.error);
    assert.equal(result.status, 0, result.stderr);
    assert.equal(result.stdout, expected[mode]);
  }
});
