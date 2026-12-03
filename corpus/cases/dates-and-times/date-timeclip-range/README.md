# A Date outside the TimeClip range serialises to null

An epoch value of `8640000000000000` milliseconds creates a valid ECMAScript
`Date`. Adding one millisecond exceeds the `TimeClip` range and creates a Date
whose time value is `NaN`.

## Observed behaviour

Both endpoints formatted as ISO strings. The adjacent out-of-range values caused
`toISOString()` to throw `RangeError` and appeared as `null` when the containing
objects were stringified.

## Application considerations

Validate timestamp units and check the constructed date’s time value before
serialising. A timestamp accidentally expressed in microseconds can otherwise
look like an explicitly missing value in a JSON payload.
