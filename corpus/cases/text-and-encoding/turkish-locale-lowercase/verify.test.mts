import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("Turkish and locale-independent lowercasing produce different key pairs", () => {
  const keys = {
    localeIndependent: input.map((value) => value.toLowerCase()),
    turkish: input.map((value) => value.toLocaleLowerCase("tr")),
  };

  assert.deepEqual(keys, expected);
});
