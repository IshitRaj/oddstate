# Why SQLite LIKE misses non-ASCII capital letters

A search for `a%` finds Ada. A search for `æ%` misses Ægir. The wildcard still
works. The first letter fails the comparison.

Run this query in an empty SQLite database. The test uses Node.js 24 or later
with `node:sqlite`.

```sql
SELECT 'Ada' LIKE 'a%' AS ascii_match,
       'Ægir' LIKE 'æ%' AS extended_match;
```

## What LIKE understands by default

The query returns 1 for Ada and 0 for Ægir. SQLite folds ASCII letters to a
common case for this match. The built-in rules leave letters outside that range
alone. A custom LIKE implementation can give different results.

For a directory, decide which names should match in each supported language. One
option is to store a separate search key and apply the same Unicode rules to the
query. Keep the original spelling for display and
[test language-specific pairs](https://oddstate.dev/cases/turkish-locale-lowercase).
