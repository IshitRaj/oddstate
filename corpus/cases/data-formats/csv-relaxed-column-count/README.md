# Why csv-parse can lose an extra field in a row

With an `id,note` header, `csv-parse` can accept a third field and then discard
it. This happens when `relax_column_count` allows uneven rows and `columns` maps
values to names.

## Three ways to fill in a delivery note

An importer expects `id,note`. A10 ends with a comma, so it supplies an empty
second value. A11 stops after the ID. A12 supplies two instructions, but only
one has a heading.

Run `node example.mjs` with Node.js 24+ and `csv-parse@7.0.3` installed.

```js
import { parse } from "csv-parse/sync";

const csv = "id,note\nA10,\nA11\nA12,Leave at door,Call on arrival\n";
try {
  parse(csv, { columns: true });
} catch (error) {
  console.log(error.code); // CSV_RECORD_INCONSISTENT_COLUMNS
}

const options = { relax_column_count: true };
const rows = parse(csv, { ...options, columns: true });
console.log(JSON.stringify(rows[0])); // {"id":"A10","note":""}
console.log(Object.hasOwn(rows[1], "note")); // false
console.log(rows[2].note); // Leave at door

const [header, ...records] = parse(csv, options);
const uneven = records.filter((row) => row.length !== header.length);
console.log(uneven.map((row) => row[0]).join(",")); // A11,A12
console.log(uneven[1][2]); // Call on arrival
```

## Keep the original row until you accept it

Strict mode accepts A10 and stops at A11. An empty field still occupies a
position, while a missing field shortens the row. In relaxed object mode, the
parser pairs fields with headings by position. The third field,
`Call on arrival`, has no matching heading and disappears.

Use arrays to set uneven rows aside for review. Decide whether an absent note
should leave an existing value untouched and an empty note should clear it.
Check for
[duplicate headers](https://oddstate.dev/cases/csv-duplicate-header-columns)
separately, even when the widths match.
