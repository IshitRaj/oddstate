import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

const millisecondsPerHour = 60 * 60 * 1000;

function describeResult(start: Date, result: Date) {
  return {
    instant: result.toISOString(),
    localHour: result.getHours(),
    elapsedHours: (result.getTime() - start.getTime()) / millisecondsPerHour,
  };
}

test("advancing the calendar day keeps 09:00 across both New York clock changes", () => {
  const results = input.map((timestamp) => {
    const start = new Date(timestamp);
    const nextCalendarDay = new Date(start);
    nextCalendarDay.setDate(start.getDate() + 1);

    const after24Hours = new Date(start.getTime() + 24 * millisecondsPerHour);

    return {
      calendarDay: describeResult(start, nextCalendarDay),
      after24Hours: describeResult(start, after24Hours),
    };
  });

  assert.deepEqual(results, expected);
});
