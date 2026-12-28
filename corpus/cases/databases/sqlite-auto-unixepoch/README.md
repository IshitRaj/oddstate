# Why SQLite misreads Unix timestamps from early 1970

The Unix timestamp 86400 means 2 January 1970 at midnight UTC. Ask SQLite to
guess the format and the same number can send an archive record thousands of
years into the past.

Run this query in an empty SQLite database. The test uses Node.js 24 or later
with `node:sqlite`.

```sql
SELECT date(86400, 'auto') = date(86400, 'unixepoch') AS same_day,
       date(86400, 'unixepoch') AS explicit_day;
```

## Why the formats overlap

The first result is 0 and the second is `1970-01-02`. A Julian day number counts
days from an ancient starting point. SQLite tries that interpretation for small
positive numbers with `auto`. This overlaps roughly the first 63 days of Unix
time.

For a column of Unix seconds, put `unixepoch` directly after the value. If a
feed mixes units or formats, record which one each source sends. An ambiguous
number alone cannot tell you the intended date.
