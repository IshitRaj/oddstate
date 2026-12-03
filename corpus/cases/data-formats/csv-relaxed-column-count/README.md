# Relaxed CSV column counts can drop fields during object mapping

With an `id,note` header, `A10,` contains an empty note and `A11` lacks
the field entirely. Enabling both `columns` and `relax_column_count` in
`csv-parse` accepts both rows. It also accepts a row with surplus fields,
but fields beyond the header have no corresponding object property.

## Observed behaviour

Strict header parsing rejected the uneven rows. The relaxed object
mode returned an empty string for `A10` and omitted the `note` property
for `A11`. It silently left `Call on arrival` out of the third object.
Relaxed array mode preserved each field and each row’s original width.

## Application considerations

When investigating a broken export, read rows as arrays or inspect the raw
record before mapping fields to column names. Decide whether a missing field
and an explicitly empty field mean the same thing for the importer.
