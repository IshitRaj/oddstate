# Why a Float32 no-data value can slip through a filter

A missing pixel can pass through a filter because the number in the JSON
metadata gets rounded when stored in 32 bits. If the file reserves that rounded
value for missing data, compare both numbers at the same precision.

## A missing reading becomes the minimum

A raster is a grid of measurements. Some exports reserve one number, called a
sentinel, for cells with no reading. If a map includes that number when choosing
its colour scale, every real reading can look almost identical.

Run `node example.mjs` with Node.js 24+. The `Float32Array` stores each
measurement in 32 bits, just like the pixels in the file.

```js
const marker = JSON.parse("-3.4028235e38");
const cells = new Float32Array([1.25, marker, -128.5, 0]);
const kept = cells.filter((cell) => cell !== marker);
console.log(kept.length); // 4
console.log(Math.min(...kept)); // -3.4028234663852886e+38

const storedMarker = Math.fround(marker);
const readings = cells.filter((cell) => cell !== storedMarker);
console.log(readings.join(", ")); // 1.25, -128.5, 0
```

## Match the precision used by the writer

JavaScript reads the JSON number into a 64-bit floating-point value. Float32 has
fewer digits of precision. Reading the rounded sample back into a JavaScript
number cannot restore those digits. `Math.fround` applies that same rounding to
the marker. The full test reads the original pixel bytes with
`DataView.getFloat32`.

This comparison assumes a reserved finite value. A real reading can round to the
same number. If the format provides a separate flag for each valid pixel, use
those flags as a mask to tell the two apart. For a different precision limit,
see
[how JSON numbers can lose integer digits](https://oddstate.dev/cases/json-integer-precision).
