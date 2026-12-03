# An RFC 3339 leap second is outside ECMAScript Date’s format

`2016-12-31T23:59:60Z` labels the leap second announced by IERS. RFC 3339
permits `60` for that moment. The ECMAScript Date Time String Format defines its
seconds field from `00` through `59`.

## Observed behaviour

Node’s `Date.parse()` returned a millisecond value for each neighbouring UTC
label and `NaN` for the seconds field that Date considers invalid. Date’s
millisecond values put the neighbours one second apart on its own time scale.

## Application considerations

If an importer receives formal RFC 3339 timestamps, decide how it represents
leap seconds before converting values to `Date`. Preserving the original input
allows upstream telemetry to be reconciled later.
