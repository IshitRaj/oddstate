# A filename containing # or % needs file URL conversion

The file named `/exports/part%20#2.csv` contains a literal percent sign
and hash. In a URL, `%20` represents a space and `#` starts a fragment.
`pathToFileURL()` encodes both characters so `fileURLToPath()` can recover
the original name.

## Observed behaviour

In Node’s explicit POSIX mode the conversion round-tripped the full path.
Direct interpolation into a `file:` URL produced a fragment of `#2.csv`
and decoded the filesystem path as `/exports/part `, ending in a space.
The correctly encoded URL ends in `part%2520%232.csv`. Its `pathname` still
has those escapes because it is a URL component. Use `fileURLToPath()` to get
the native filename.

## Application considerations

Use the filesystem path converters at the boundary between native paths and
file URLs, such as when resolving import locations supplied as filenames.
Keep the literal `%20` in the fixture to catch double decoding as well as
fragment loss.
