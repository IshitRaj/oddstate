import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("Date accepts both exact limits and represents out-of-range timestamps as null in JSON", () => {
  for (const [index, milliseconds] of input.cases.entries()) {
    const iso = expected[index];
    assert.notEqual(iso, undefined);
    const date = new Date(milliseconds);
    if (iso === null) {
      assert.equal(Number.isNaN(date.getTime()), true);
      assert.throws(() => date.toISOString(), RangeError);
    } else {
      assert.equal(date.getTime(), milliseconds);
      assert.equal(date.toISOString(), iso);
    }
    assert.deepEqual(JSON.parse(JSON.stringify({ date })), { date: iso });
  }
});
