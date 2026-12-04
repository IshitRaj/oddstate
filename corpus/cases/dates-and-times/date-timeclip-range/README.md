# A Date outside the TimeClip range serialises to null

An epoch value of `8640000000000000` milliseconds creates a valid ECMAScript
`Date`. Adding one millisecond exceeds the `TimeClip` range and creates a Date
whose time value is `NaN`.

## Observed behaviour

Both endpoints formatted as ISO strings. One millisecond past either endpoint,
`toISOString()` threw `RangeError`. The same invalid Date appeared as `null`
inside JSON because `JSON.stringify()` calls `Date.prototype.toJSON()`, which
returns `null` for a non-finite time value.

## Application considerations

Validate the timestamp units and check `Number.isFinite(date.getTime())` before
serialising. A timestamp accidentally expressed in microseconds can otherwise
look like an explicitly missing value in a JSON payload.
