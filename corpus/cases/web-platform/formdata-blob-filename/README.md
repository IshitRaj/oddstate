# FormData gives an unnamed Blob the filename blob

Appending a bare `Blob` to `FormData` creates a file entry with the
default filename `blob`. The form entry algorithm converts the Blob to a
File and uses the optional third argument to override that name. A generated
CSV can therefore reach a service with the right bytes and an unexpected
filename.

## Observed behaviour

Node serialised `filename="blob"` without a third argument and
`filename="daily.csv"` with one. Parsing those multipart requests reproduced
the same CSV data and media type, with the corresponding filenames.

## Application considerations

Supply a filename for generated uploads when the receiver uses the name
for display, routing or extension checks. Test the multipart part’s
disposition separately from its content and media type.
