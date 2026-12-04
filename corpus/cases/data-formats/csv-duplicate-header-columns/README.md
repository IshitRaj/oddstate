# Duplicate CSV headers can discard earlier columns

Mapping `customer,phone,phone` to an object gives both phone columns the same
property name. The `columns` option in `csv-parse` keeps the last value by
default. `group_columns_by_name` collects repeated values in column order.

## Observed behaviour

The same contact row gives two different shapes for the `phone` property.

- Default with `columns`: `phone: "555-0142"`.
- With grouping enabled: `phone: ["555-0101", "555-0142"]`.

The customer ID remains a string in both modes.

## Application considerations

Validate header uniqueness before importing when each column should have a
distinct meaning. If repetition represents a list, enable grouping and account
for the resulting array values in validation.
