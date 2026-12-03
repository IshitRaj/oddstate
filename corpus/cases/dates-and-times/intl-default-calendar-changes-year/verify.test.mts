import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("the Thai default calendar and Gregorian override give different year fields", () => {
  const instant = new Date(input.instant);
  const fields = {
    timeZone: "UTC",
    year: "numeric",
    numberingSystem: "latn",
  } as const;
  const variants = [
    { options: fields, result: expected.localeDefault },
    {
      options: { ...fields, calendar: input.override },
      result: expected.gregorian,
    },
  ];
  for (const { options, result } of variants) {
    const format = new Intl.DateTimeFormat(input.locale, options);
    assert.equal(format.resolvedOptions().calendar, result.calendar);
    assert.equal(
      format.formatToParts(instant).find(({ type }) => type === "year")?.value,
      result.year,
    );
  }
});
