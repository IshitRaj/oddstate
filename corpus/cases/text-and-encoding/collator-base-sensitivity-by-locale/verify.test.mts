import assert from "node:assert/strict";
import { test } from "node:test";

import expected from "./fixtures/expected.json" with { type: "json" };
import input from "./fixtures/input.json" with { type: "json" };

test("German and Swedish use different base letters for the same strings", () => {
  assert.deepEqual(
    Intl.Collator.supportedLocalesOf(input.locales),
    input.locales,
  );
  const [left, right] = input.comparison;
  assert.ok(left !== undefined && right !== undefined);
  const observed = Object.fromEntries(
    input.locales.map((locale) => {
      const collator = new Intl.Collator(locale, {
        sensitivity: "base",
        usage: "sort",
      });
      return [
        locale,
        {
          comparisonSign: Math.sign(collator.compare(left, right)),
          sorted: [...input.words].sort(collator.compare),
        },
      ];
    }),
  );

  assert.deepEqual(observed, expected);
});
