# Duplicate CSV headers can discard earlier columns

With `columns: true`, `csv-parse` keeps only the last `phone` in a row headed
`customer,phone,phone`. Enable `group_columns_by_name` if both numbers belong in
a list.

## Where the first number goes

A contact export has three fields per row but only two distinct headings. When
the parser builds an object, it assigns the home number to `phone`, then writes
the work number to the same property.

Run `node example.mjs` with Node.js 24+ and `csv-parse@7.0.3` installed in the
project.

```js
import { parse } from "csv-parse/sync";

const csv = "customer,phone,phone\nA41,555-0101,555-0142\n";
const [contact] = parse(csv, { columns: true });
console.log(contact.phone); // 555-0142

const [grouped] = parse(csv, {
  columns: true,
  group_columns_by_name: true,
});
console.log(grouped.phone.join(", ")); // 555-0101, 555-0142
console.log(typeof grouped.customer); // string
```

## When to group phone numbers

Grouping keeps the column order. Here `phone` becomes an array, but `customer`
remains a string. If the next export has only one `phone` column, that too will
be a string.

If home and work have different meanings, ask for distinct headings or reject
repeated names before mapping. Distinct names still leave a problem when
[a row has more fields than names](https://oddstate.dev/cases/csv-relaxed-column-count).
