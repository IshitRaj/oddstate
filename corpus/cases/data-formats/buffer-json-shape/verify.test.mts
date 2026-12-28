import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why JSON.stringify() turns a Node Buffer into an object", () => {
  const file = Buffer.from(input.bytes);
  const wire = JSON.stringify(file);
  assert.equal(wire, '{"type":"Buffer","data":[65,255]}');
  assert.deepEqual(Buffer.from(JSON.parse(wire)), file);
  const text = file.toString("base64");
  assert.equal(text, "Qf8=");
  assert.deepEqual(Buffer.from(text, "base64"), file);
});
