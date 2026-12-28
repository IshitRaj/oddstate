# Why SQLite casts '12kg' to 12 without an error

SQLite accepts the first two digits in `12kg` and stops at the letter k. An
importer expecting a count of items could save a weight as a count.

Run this query in an empty SQLite database. The test uses Node.js 24 or later
with `node:sqlite`.

```sql
SELECT CAST('12kg' AS INTEGER) AS suffix,
       CAST('none' AS INTEGER) AS invalid,
       CAST('0' AS INTEGER) AS valid;
```

## Can zero mean a failed conversion?

The three values are 12, 0 and 0. SQLite takes the longest leading part it can
read as an integer after any leading spaces. With no such digits it returns
zero. The last two results now look identical.

Keep the raw field until you have checked its full spelling and range. For a
count of items, decide whether signs, spaces and units are allowed. Send
rejected fields back with their original text so the sender can correct them.
