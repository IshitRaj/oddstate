# JSON Merge Patch replaces whole arrays

A JSON Merge Patch containing `"channels":["push"]` replaces the entire channel
list. It does not add `push` to existing choices. An object such as `view`
follows a different rule.

## Changing a theme and adding a notification

A settings form should switch to a dark theme and enable push notifications
while keeping email. Both patches below change the theme. Only the second lists
every channel the user wants to keep.

Run the query in SQLite with JSON support, for example `sqlite3 :memory:`. The
full test uses the SQLite library in Node.js 24+.

```sql
WITH settings(doc) AS (
  VALUES ('{"view":{"theme":"light","density":"compact"},"channels":["email"]}')
)
SELECT json_patch(doc, '{"view":{"theme":"dark"},"channels":["push"]}') AS changed,
       json_patch(doc, '{"view":{"theme":"dark"},"channels":["email","push"]}') AS both
FROM settings;
```

Both results have a `dark` theme and keep `compact` density. The `changed`
column has only `push`. The `both` column keeps `email` alongside `push`.

## What gets merged?

RFC 7396 processes an object patch one named member at a time. It finds `view`,
then applies the nested change to `theme`. The patch says nothing about
`density`, so the existing value survives.

An array is a single replacement value under these rules. There is no
instruction to compare positions, append new items or remove duplicates.

Send the complete list when the caller owns that list. If two clients can edit
it independently, a stale list can erase another change. Consider an explicit
operation such as “enable push” instead. For object members,
[sending null and omitting a field](https://oddstate.dev/cases/json-stringify-undefined)
also have different meanings. Merge Patch uses `null` to remove a member.
