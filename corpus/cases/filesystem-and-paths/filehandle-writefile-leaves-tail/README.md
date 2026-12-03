# FileHandle.writeFile() can leave bytes from a longer file

Writing `{"state":"ok"}` to an existing handle opened with `r+` can leave bytes
from `{"state":"previous"}` at the end of the file. The handle writes the
supplied bytes from its cursor. Calling `fs.writeFile()` on a pathname opens
with `w` by default to truncate the file before writing.

## Observed behaviour

The handle overwrote the prefix and left a suffix. `JSON.parse()` rejected the
resulting document. Writing the same replacement through the pathname’s default
`w` open produced valid JSON.

## Application considerations

Use a pathname write or explicitly truncate when replacing complete content.
Choose a separate temporary-file and rename workflow if readers require atomic
replacement.
