import assert from "node:assert/strict";
import { test } from "node:test";
import input from "./fixtures/input.json" with { type: "json" };

test("Why JSON.stringify() throws on a circular reference", () => {
  assert.equal(JSON.stringify([input, input]), '[{"id":"blue"},{"id":"blue"}]');
  const label = Object.assign({}, input, { parent: input });
  label.parent = label;
  assert.throws(() => JSON.stringify(label), TypeError);
  assert.equal(
    JSON.stringify({ id: label.id, parentId: label.parent.id }),
    '{"id":"blue","parentId":"blue"}',
  );
});
