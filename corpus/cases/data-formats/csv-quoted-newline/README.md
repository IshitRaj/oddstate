# A quoted newline can belong to one CSV field

A CSV delivery note such as `"Leave by the side door\r\nRing the bell once"`
contains a line break inside a single field. In RFC 4180’s CSV format,
double quotes let a field contain a line break. Splitting at every line
break divides that delivery record in two.

## Observed behaviour

With a header row and CRLF record separators configured, `csv-parse` returned
two delivery records and retained the embedded CRLF in the first note.
Splitting those same bytes at CRLF yielded four nonempty physical lines,
including the header.

## Application considerations

Use a CSV parser configured for the exporter’s dialect before validating
columns or counting records. Keep the original CRLF fixture when writing
import tests. Normalising the line endings would change the value the parser
should return for the multiline note.
