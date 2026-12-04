# A Float32 no-data sentinel can differ from its JSON number

A raster can reserve a pixel value to mean “no measurement”. Here the JSON
metadata declares `-3.4028235e38` as that no-data value. The raster stores
samples in 32-bit floating-point format (binary32), where the nearest value is
`-3.4028234663852886e38`. Both values become JavaScript numbers when read,
and they still differ.

## Observed behaviour

Reading the four samples with `DataView.getFloat32()` and filtering by exact
equality with the JSON number kept the no-data pixel. Applying `Math.fround()`
to the metadata before filtering matched the stored sentinel and excluded it. The remaining samples were `1.25`, `-128.5` and `0`.

## Application considerations

Compare no-data values in the precision of the declared sample format, or
consume the format’s validity mask when provided. This fixture supplies raw band
bytes alongside the metadata.
