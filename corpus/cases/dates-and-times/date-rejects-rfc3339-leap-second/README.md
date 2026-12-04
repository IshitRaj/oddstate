# An RFC 3339 leap second is outside ECMAScript Date’s format

`2016-12-31T23:59:60Z` labels the leap second announced by IERS. RFC 3339
permits `60` for that moment. The ECMAScript Date Time String Format defines its
seconds field from `00` through `59`.

## Observed behaviour

Node’s `Date.parse()` returned `NaN` for the leap second. It parsed the
surrounding labels, `2016-12-31T23:59:59Z` and `2017-01-01T00:00:00Z`, as
instants 1,000 milliseconds apart. ECMAScript Date’s time scale assigns
86,400 seconds to each day and has no separate slot for the leap second.

## Application considerations

If an importer receives formal RFC 3339 timestamps, decide how it represents
leap seconds before converting values to `Date`. Preserving the original input
allows upstream telemetry to be reconciled later.
