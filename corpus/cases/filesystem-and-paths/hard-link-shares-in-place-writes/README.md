# A hard-linked file sees in-place writes through its other name

After `fs.link()` creates a second name for a file, both names can read newly
written bytes. A hard link points to the same file, so it behaves differently
from a copy made for an archive.

## Observed behaviour

A write through the original pathname changed the contents returned from the
hard link. A separate file made with `copyFileSync()` still returned the old
line. The write updated the original file in place.

## Application considerations

Use an independent copy if a backup must preserve the previous bytes. Hard links
can share storage safely when some other rule makes the original content
immutable.
