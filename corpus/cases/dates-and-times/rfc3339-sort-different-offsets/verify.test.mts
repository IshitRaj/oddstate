import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("offsets reverse the text order but fixed-format UTC keys follow epoch order", () => {
  assert.deepEqual([...input].sort(), expected.lexical);
  const instants = input.map((text) => new Date(text));
  const chronological = [...instants].sort((a, b) => a.getTime() - b.getTime());
  assert.deepEqual(
    chronological.map((date) => date.toISOString()),
    expected.utc,
  );
  assert.deepEqual(
    instants.map((date) => date.toISOString()).sort(),
    expected.utc,
  );
});
