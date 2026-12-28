# Why SQLite length() stops at a NUL character

A label containing A, a zero byte and B has a text length of 1 in SQLite. The B
is still there. A text length check alone misses part of the stored value.

Run this query in an empty SQLite database. The test uses Node.js 24 or later
with `node:sqlite`.

```sql
WITH labels(value) AS (VALUES ('A' || char(0) || 'B'))
SELECT length(value) AS characters,
       length(CAST(value AS BLOB)) AS bytes,
       hex(value) AS encoded
FROM labels;
```

## Read the bytes behind the count

In a fresh UTF-8 database the columns show 1, 3 and `410042`. The middle byte is
NUL, a character with value zero. It ends the count for text. A BLOB is a
sequence of bytes, so its length includes all three.

If the field holds machine data, store it as a BLOB. For ordinary labels, check
for embedded NUL before saving. A byte count alone cannot tell you how much text
is visible either, since
[UTF-8 characters can span several bytes](https://oddstate.dev/cases/utf8-byte-length).
