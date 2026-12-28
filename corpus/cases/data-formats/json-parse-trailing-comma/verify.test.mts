import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why JSON.parse() rejects a trailing comma", () => {
  assert.throws(() => JSON.parse(input.broken), SyntaxError);
  assert.deepEqual(JSON.parse(input.label), ["sale,]"]);
  const saved = JSON.stringify([1, 2]);
  assert.equal(saved, "[1,2]");
  assert.deepEqual(JSON.parse(saved), [1, 2]);
});
