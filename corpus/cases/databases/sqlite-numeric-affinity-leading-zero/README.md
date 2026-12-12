# SQLite NUMERIC affinity can strip leading zeros from text IDs

SQLite can store the string `"000123"` as the integer `123` in a `NUMERIC`
column. A `TEXT` column keeps the leading zeros when you supply the original
string.

## Two product labels become one lookup

Suppose `000123` and `123` name different products. An importer passes both as
strings, yet a search in the numeric column matches two rows.

Start `sqlite3 :memory:` and run these statements in order. `typeof()` reports
how SQLite actually stored each value.

```sql
CREATE TABLE labels(as_number NUMERIC, as_code TEXT);
INSERT INTO labels VALUES
  ('000123', '000123'), ('123', '123'), ('A123', 'A123');

SELECT as_number, typeof(as_number), as_code, typeof(as_code)
FROM labels ORDER BY rowid;

SELECT COUNT(*) FROM labels WHERE as_number = '000123';
SELECT COUNT(*) FROM labels WHERE as_code = '000123';
```

The first two `as_number` values are both the integer `123`. The `as_code`
column keeps the two spellings as text. `A123` stays text on both sides. The
final counts are two and one.

## Choose the type by what the digits mean

SQLite calls a column's preferred type its affinity. In this ordinary table,
`NUMERIC` tries to convert text that looks like a number. Quoting a value in SQL
or binding a string does not turn off that conversion.

Use a text column and keep identifiers as strings through the whole import.
Converting `123` back to text cannot tell you how many zeros were there. Padding
works only if a separate rule specifies the width. Check earlier steps too,
since
[JSON parsing can change large numeric IDs](https://oddstate.dev/cases/json-integer-precision).
