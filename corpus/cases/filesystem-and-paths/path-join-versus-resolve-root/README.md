# path.join() and path.resolve() handle a later absolute segment differently

Given `/imports/staged` and `/archive/report.csv`, `path.posix.join()` keeps
both segments. `path.posix.resolve()` scans from the right and anchors the
result at the later absolute path.

## Observed behaviour

Node returned `/imports/staged/archive/report.csv` from `join()` and
`/archive/report.csv` from `resolve()`. Both APIs kept the base when the
destination omitted the leading slash.

## Application considerations

Decide whether a machine-specific absolute setting should override the
application’s default directory. Test both forms when refactoring configuration
code between the two APIs.
