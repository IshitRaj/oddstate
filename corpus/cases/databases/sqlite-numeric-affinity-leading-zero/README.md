# SQLite NUMERIC affinity can strip leading zeros from text IDs

Binding `"000123"` as a string can still make SQLite store the integer `123`. A
`NUMERIC` column applies affinity to text that represents a number. A `TEXT`
column keeps the padded input.

## Observed behaviour

Both digit-only identifiers produced the same integer in the numeric column. The
alphanumeric control stayed text in both columns.

## Application considerations

Declare columns for IDs, postal codes or product codes with `TEXT` affinity when
the original spelling carries meaning. Supply padded digits and their unpadded
counterpart in import tests.
