# RFC 3339 text can sort differently from its instants

`07:15Z` sorts before `08:45+02:00` as text, even though the latter instant
occurs 30 minutes earlier. RFC 3339 describes when string ordering works,
including the same offset and offset spelling, and the same number of
fractional-second digits.

## Observed behaviour

The original strings sorted in reverse chronological order. Sorting their
`toISOString()` values put `06:45Z` ahead of `07:15Z` and agreed with comparison
of the epoch milliseconds.

## Application considerations

For chronological indexes, use epoch values at the precision your input
requires, or normalise to a fixed-width UTC timestamp at ingestion. Keep the original text separately when its
reported offset matters.
