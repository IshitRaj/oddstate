import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("JSON.stringify omits an undefined property but preserves an explicit null", () => {
  assert.equal(
    JSON.stringify({ [input.property]: undefined }),
    expected.undefinedProperty,
  );
  assert.equal(
    JSON.stringify({ [input.property]: null }),
    expected.nullProperty,
  );
});

test("JSON.stringify writes null at an undefined array position", () => {
  const values: (string | null | undefined)[] = [...input.array];
  values[input.undefinedIndex] = undefined;

  assert.equal(JSON.stringify(values), expected.undefinedArrayEntry);
});
