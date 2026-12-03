import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("h24 remaps the zero hour but leaves midday alone", () => {
  for (const hourCycle of ["h23", "h24"] as const) {
    const format = new Intl.DateTimeFormat(input.locale, {
      hourCycle,
      timeZone: "UTC",
      numberingSystem: "latn",
      hour: "2-digit",
      minute: "2-digit",
    });
    assert.equal(format.resolvedOptions().hourCycle, hourCycle);
    const times = [input.midnight, input.midday].map((time) =>
      format
        .formatToParts(new Date(time))
        .filter(({ type }) => type === "hour" || type === "minute")
        .map(({ value }) => value),
    );
    assert.deepEqual(times, expected[hourCycle]);
  }
});
