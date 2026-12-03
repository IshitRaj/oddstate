# A Float32 no-data sentinel can differ from its JSON number

The metadata number `-3.4028235e38` and a binary32 raster sample stored from
that number can compare unequal. JSON parsing delivers a double-precision
JavaScript Number. The sample has been rounded to the nearest binary32 value.

## Observed behaviour

Reading the four samples with `DataView.getFloat32()` and filtering by exact
equality with the JSON number kept the no-data pixel. Applying `Math.fround()`
to the metadata before filtering matched the stored sentinel and excluded it.

## Application considerations

Compare no-data values in the precision of the declared sample format, or
consume the format’s validity mask when provided. This fixture supplies raw band
bytes alongside the metadata.
