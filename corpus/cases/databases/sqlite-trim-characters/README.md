# Why SQLite trim() removes more than a suffix

Removing `.csv` from `sales.csv` with `trim` gives `ale`. The extra missing
letters come from both ends of the name.

Run this query in an empty SQLite database. The test uses Node.js 24 or later
with `node:sqlite`.

```sql
WITH files(name) AS (VALUES ('sales.csv'))
SELECT trim(name, '.csv') AS trimmed,
       CASE WHEN substr(name, -4) = '.csv'
            THEN substr(name, 1, length(name) - 4)
            ELSE name END AS stem
FROM files;
```

## Where does trimming stop?

The dot, c, s and v can each disappear on their own. SQLite strips the first s,
stops at a, then works backwards through the extension and the last s of sales.
Using `rtrim` would still lose that last s.

For this exact, case-sensitive extension, check the last four characters first.
The second column keeps `sales` and the ELSE branch leaves other filenames
alone. Decide separately whether an uppercase extension also counts.
