# Form query decoding turns a bare plus into a space

When copying this template, place the case under
`cases/<category-id>/<case-id>/` and set `category` and `id` in `case.json` to
match those directory names.

The form query parser replaces a bare plus with a space before percent decoding.
An encoded plus survives that first step and decodes to a literal plus.

## Observed behaviour

Record the results after running the reproducer. Include the runtime or
environment details that affect the observation.

## Application considerations

Describe what an application should preserve, validate or document at this
boundary.
