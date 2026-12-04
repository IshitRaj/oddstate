# Relaxed CSV column counts can drop fields during object mapping

With an `id,note` header, `A10,` contains an empty note and `A11` lacks
the field entirely. Enabling both `columns` and `relax_column_count` in
`csv-parse` accepts both rows. It also accepts a row with surplus fields,
but fields beyond the header have no corresponding object property.

## Observed behaviour

Strict parsing rejected the file. With relaxed column counts and object mapping,
the same three rows became these objects.

```json
[
  { "id": "A10", "note": "" },
  { "id": "A11" },
  {
    "id": "A12",
    "note": "Leave at door"
  }
]
```

The third row also contained `Call on arrival` in a column with no header. In
array mode, all three fields survived and every row kept its original width.

## Application considerations

When investigating a broken export, read rows as arrays or inspect the raw
record before mapping fields to column names. Decide whether a missing field
and an explicitly empty field mean the same thing for the importer.
