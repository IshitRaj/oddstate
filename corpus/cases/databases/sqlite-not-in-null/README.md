# Why a NULL in a SQLite NOT IN list can hide every row

`102 NOT IN (101, NULL)` gives `NULL` in SQLite. A `WHERE` clause keeps only
true results, so it drops `102` even though `101` is the only known ID in the
list.

## Selecting shipments that are not on hold

A warehouse has shipments `101` and `102` ready to leave. One hold names
shipment `101`. A second hold has no shipment ID. A dispatcher expecting to see
`102` gets an empty list.

Run these SQL blocks in order in one fresh SQLite session, such as
`sqlite3 :memory:`. The full test uses the same setup with the SQLite library in
Node.js 24+.

```sql
CREATE TABLE shipments (id INTEGER PRIMARY KEY);
CREATE TABLE holds (shipment_id INTEGER);
INSERT INTO shipments (id) VALUES (101), (102);
INSERT INTO holds (shipment_id) VALUES (101), (NULL);

SELECT id FROM shipments
WHERE id NOT IN (SELECT shipment_id FROM holds)
ORDER BY id;
-- No rows, even though 102 has no known hold.
```

## NULL introduces a third answer

`NULL` represents a missing or unknown value. It is not zero or an empty string.
In SQL's three-valued logic, a condition can be true, false or unknown. Ordinary
equality and inequality with `NULL` produce unknown. Use `IS NULL` when you mean
to test for that missing value.

For shipment `101`, the known hold makes `NOT IN` false. For shipment `102`,
SQLite can establish that `102 <> 101` is true but cannot tell whether
`102 <> NULL` is true. The result is unknown.
[WHERE drops both false and unknown results](https://www.sqlite.org/lang_select.html#whereclause).

An empty list is different from a list containing `NULL`. With no rows in the
subquery,
[SQLite evaluates NOT IN as true](https://www.sqlite.org/lang_expr.html#the_in_and_not_in_operators),
even for a missing value on the left.

```sql
SELECT 102 <> 101 AS known_difference,
       102 <> NULL AS unknown_difference,
       102 NOT IN (101, NULL) AS excluded;
-- 1 | NULL | NULL (the SQLite shell normally displays NULL as blank)
```

## Ignore unknown holds only if that matches the policy

If an unknown hold should match no shipment, ask whether a matching row exists.
The inner query checks one shipment at a time by referring to `s.id` from the
outer query. This is called a correlated subquery.

```sql
SELECT s.id FROM shipments AS s
WHERE NOT EXISTS (
  SELECT 1 FROM holds AS h WHERE h.shipment_id = s.id
)
ORDER BY s.id;
-- 102
```

`SELECT 1` supplies a constant because `EXISTS` only checks whether it found a
row. Neither hold matches `102`, so `NOT EXISTS` keeps that shipment.

You can also keep `NOT IN` and filter out the unknown IDs in the subquery.

```sql
SELECT id FROM shipments
WHERE id NOT IN (
  SELECT shipment_id FROM holds WHERE shipment_id IS NOT NULL
)
ORDER BY id;
-- 102
```

Both alternatives express a policy of ignoring unknown hold IDs. If an
unresolved hold should block dispatch until reviewed, returning no shipments may
be intentional. If unknown IDs are invalid data, require `NOT NULL` in the
schema after deciding how to handle existing records.

The shipment IDs here cannot be `NULL`. If they could, the two queries would
differ. With a known hold for `101`, a shipment with a missing ID would pass
`NOT EXISTS` but fail the filtered `NOT IN` test.

For a different rule about missing IDs, see
[why SQLite UNIQUE permits multiple NULLs](https://oddstate.dev/cases/sqlite-unique-allows-multiple-nulls).
