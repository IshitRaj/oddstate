# A quoted newline can belong to one CSV field

One delivery note can span two lines. In RFC 4180 CSV, a line break inside
double quotes belongs to the field. Splitting the file into lines first breaks
that record in two.

## Four lines, two deliveries

Suppose an importer skips the header and counts each remaining line as a
shipment. Here it would schedule three deliveries. The instruction to ring the
bell still belongs to A10.

Run `node example.mjs` in a Node.js 24+ project with `csv-parse@7.0.3`
installed. Each `\r\n` represents one Windows-style line break (CRLF).

```js
import { parse } from "csv-parse/sync";

const csv =
  "id,note\r\n" +
  'A10,"Leave by the side door\r\nRing the bell once"\r\n' +
  "A11,Reception\r\n";

console.log(csv.split("\r\n").filter(Boolean).length); // 4
const rows = parse(csv, { columns: true, record_delimiter: "\r\n" });
console.log(rows.length); // 2
console.log(JSON.stringify(rows[0].note));
// "Leave by the side door\r\nRing the bell once"
```

## Let the parser find the end of the record

The opening quote starts a quoted field. The parser keeps the next CRLF as text.
After the closing quote, the following CRLF ends the record. With
`columns: true`, the parser uses the first record as column names. That leaves
two data records.

Match the separator and quoting rules to the exporter. Count deliveries and
[check the number of fields in each row](https://oddstate.dev/cases/csv-relaxed-column-count)
after parsing. For large inputs, use a streaming CSV parser that remembers open
quotes between chunks. Keep the fixture's original line endings when testing the
note itself.
