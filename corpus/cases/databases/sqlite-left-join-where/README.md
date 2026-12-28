# Why a WHERE clause drops rows after a LEFT JOIN

A report should show both shops, even the one with no open orders. Filtering for
open orders after the join leaves only shop 1.

Run this query in an empty SQLite database. The test uses Node.js 24 or later
with `node:sqlite`.

```sql
WITH shops(id) AS (VALUES (1), (2)),
     orders(shop, status) AS (VALUES (1, 'open'), (2, 'closed'))
SELECT (SELECT count(*) FROM shops LEFT JOIN orders ON shop = id
        WHERE status = 'open') AS after_join,
       (SELECT count(*) FROM shops LEFT JOIN orders
        ON shop = id AND status = 'open') AS during_join;
```

## Which rows survive the filter?

The first count is 1. Shop 2 matches a closed order, then `WHERE` removes that
row. A shop with no orders would also disappear because its missing status is
NULL and the comparison must be true to pass.

The second count is 2. The condition in `ON` limits which orders can match.
SQLite keeps shop 2 and fills the order columns with NULL. To count open orders
per shop,
[count a non-null order column](https://oddstate.dev/cases/sqlite-left-join-count-star)
and group by shop.
