# A NULL in a SQLite NOT IN subquery can hide unmatched rows

A hold list containing shipment `101` and `NULL` can make
`WHERE id NOT IN (SELECT shipment_id FROM holds)` return no shipments.
For shipment `102`, that test asks whether `102` differs from both `101`
and the unknown hold ID. The first comparison is true and the second yields
`NULL`, so the combined result is `NULL`. SQLite keeps only rows for which
`WHERE` is true.

## Observed behaviour

With the `NULL` present, `NOT IN` returned no rows. `NOT EXISTS`
with an equality match returned shipment `102` because no hold row
matched that ID. Removing the `NULL` made `NOT IN` return `102` too.

## Application considerations

When selecting rows that lack a match, check the nullability of the keys
returned by the subquery. If a null hold should match no shipment, an
explicit `NOT EXISTS` equality check expresses that policy. The fixture
assumes non-null shipment IDs.
