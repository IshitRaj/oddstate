import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };

test("duplicate quantity properties collapse before the reviver runs", () => {
  const inputFile = new URL("./fixtures/input.json", import.meta.url);
  const input = readFileSync(inputFile, "utf8");
  const rawQuantities = Array.from(
    input.matchAll(/"quantity"\s*:\s*(\d+)\s*(?=[,}])/g),
    ([, value]) => value,
  );
  assert.deepEqual(rawQuantities, ["1", "3"]);

  const quantities: unknown[] = [];
  const parsed: unknown = JSON.parse(input, (key, value: unknown) => {
    if (key === "quantity") {
      quantities.push(value);
    }

    return value;
  });

  assert.deepEqual(parsed, expected);
  assert.deepEqual(quantities, [expected.quantity]);
});
