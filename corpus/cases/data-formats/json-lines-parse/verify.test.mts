import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why JSON.parse() fails on the second line of a JSONL file", () => {
  assert.throws(() => JSON.parse(input.file), SyntaxError);
  const lines = input.file.split(/\r?\n/);
  if (lines.at(-1) === "") {
    lines.pop();
  }
  const rows = lines.map((line) => JSON.parse(line));
  assert.deepEqual(rows, [{ message: "a\nb" }, { message: "c" }]);
  assert.throws(() => JSON.parse(""), SyntaxError);
});
