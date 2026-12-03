# A Windows path with a drive letter can still be relative

`C:reports\daily.csv` names a path relative to the current directory on
drive `C:`. Adding a backslash after the colon anchors it at the root of that
drive. A configuration parser that checks only for a drive letter can accept
a location whose meaning changes with the working directory.

## Observed behaviour

`path.win32.isAbsolute()` returns false for the drive-relative input and true
for the rooted input. With `C:\jobs\nightly` as the supplied base,
`path.win32.resolve()` keeps that directory only for the relative input.
`path.posix.basename()` treats the backslashes as ordinary characters.
The test exercises the path grammars without opening files.

## Application considerations

Use `path.win32` to interpret Windows paths in a manifest on any host. If a
setting requires a fully qualified Windows path, account for paths that name a
drive without its root and paths that start at the root of the current drive
without naming it. A fixed base on the same drive makes the fixture independent
of per-drive working directories.
