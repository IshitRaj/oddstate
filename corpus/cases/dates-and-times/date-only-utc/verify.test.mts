import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("a date-only string uses UTC while an offsetless date-time uses local time", () => {
  assert.equal(
    new Date(input.dateOnly).toISOString(),
    expected.utcFromDateOnly,
  );
  assert.equal(
    new Date(input.utcMidnight).toISOString(),
    expected.utcFromDateOnly,
  );
  assert.equal(
    new Date(input.localMidnight).toISOString(),
    expected.utcFromLocalMidnight,
  );
});

test("a UTC midnight can fall on the previous local calendar day", () => {
  assert.equal(
    new Date(input.dateOnly).getDate(),
    expected.localDayFromDateOnly,
  );
});
