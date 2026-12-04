# FileHandle.writeFile() can leave bytes from a longer file

Writing `{"state":"ok"}` to an existing handle opened with `r+` can leave bytes
from `{"state":"previous"}` at the end of the file. The handle writes the
supplied bytes from its cursor. Calling `fs.writeFile()` on a pathname opens
with `w` by default to truncate the file before writing.

## Observed behaviour

From the start of the `r+` handle, the shorter write produced
`{"state":"ok"}ious"}`. The trailing bytes came from the old document, so
`JSON.parse()` rejected the result. Writing the same replacement through the pathname’s default
`w` open produced valid JSON.

## Application considerations

Use a pathname write with the default `w` flag when replacing complete
content. If you reuse a handle, write from the start and set the file length
explicitly so old trailing bytes are removed.
Choose a separate temporary-file and rename workflow if readers require atomic
replacement.
