# How to sort values inside SQLite group_concat()

A route can read `Pier, Park` on the way out and `Park, Pier` on the way back.
Sorting a report by route name cannot set the order of stops inside either
string.

Run this query in an empty SQLite database. The test uses Node.js 24 or later
with `node:sqlite`.

```sql
WITH stops(pos, name) AS (VALUES (2, 'Park'), (1, 'Pier'))
SELECT group_concat(name, ', ' ORDER BY pos) AS outbound,
       group_concat(name, ', ' ORDER BY pos DESC) AS inbound
FROM stops;
```

## Sort before joining the names

The first call reads stop 1 first. The second reads stop 2 first. Without an
order inside the aggregate, SQLite can feed it rows in any order. A small test
might happen to return the desired string every time.

Use the position in the route as the sort key. If two stops can share a
position, add a second key that breaks the tie. Ordering inside the aggregate
requires SQLite 3.44 or later.
