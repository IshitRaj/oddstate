# Intl.DateTimeFormat can display year 2567 for a 2024 instant

Formatting 1 January 2024 with `Intl.DateTimeFormat("th-TH")` can give year
`2567`. That is the Buddhist calendar year for the same day.

## A report with two different years

Imagine a report heading that should match a Gregorian year in an export.
Switching the language to Thai can change the calendar as well as the words. A
locale such as `th-TH` identifies a set of language and regional conventions.

Run `node example.mjs` with Node.js 24+ and full Thai locale data. Both
formatters use UTC and Latin digits so only the calendar changes.

```js
const instant = new Date("2024-01-01T00:00:00Z");
for (const calendar of [undefined, "gregory"]) {
  const format = new Intl.DateTimeFormat("th-TH", {
    calendar,
    timeZone: "UTC",
    year: "numeric",
    numberingSystem: "latn",
  });
  const year = format.formatToParts(instant).find((p) => p.type === "year");
  console.log(format.resolvedOptions().calendar, year.value);
}
// buddhist 2567
// gregory 2024
```

## Ask which calendar the formatter chose

The installed locale data determines the default calendar. If the observed year
differs between machines, compare the calendar names returned by
`resolvedOptions()`. This helps distinguish a change in calendar behaviour from
a time zone change. `formatToParts()` lets you inspect the year without assuming
a particular era label or punctuation.

Keep the locale default when readers expect their usual calendar. Request
`calendar: "gregory"` when the report requires that calendar, and check support
on the target runtime. Store the timestamp separately from its label. Even
[the hour shown at midnight](https://oddstate.dev/cases/intl-hour-cycle-midnight)
depends on the formatter.
