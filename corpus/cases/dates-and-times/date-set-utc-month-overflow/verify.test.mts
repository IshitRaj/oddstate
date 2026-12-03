import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("setting the UTC month carries an out-of-range day into March", () => {
  const results = input.starts.map((start) => {
    const overflow = new Date(start);
    overflow.setUTCMonth(input.targetMonthIndex);

    const firstDay = new Date(start);
    firstDay.setUTCMonth(input.targetMonthIndex, 1);

    return {
      overflow: overflow.toISOString(),
      firstDay: firstDay.toISOString(),
    };
  });

  assert.deepEqual(results, expected);
});
