# A gzip file can contain more than one compressed member

Appending one complete gzip file to another creates a valid file with two
gzip members. RFC 1952 places members directly one after another. A tool
that reads one member can report success and omit the second log batch.

## Observed behaviour

Node’s `gunzipSync()` returned both lines from the combined file. The first
member alone returned only the first line. The bytes after that first member
also decompressed independently to the second line.

## Application considerations

When importing logs or exports assembled from separately compressed batches,
test that the reader advances through all members. Use the combined fixture
as an entire gzip file. Its `.bin` suffix is a corpus convention.
