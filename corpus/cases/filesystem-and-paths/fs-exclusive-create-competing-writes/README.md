# The wx flag lets one writer create a shared destination

Two jobs can both see that `claimed.txt` is absent before either writes. Opening
with `wx` makes the existence check part of creating the file. A competing
writer receives `EEXIST`.

## Observed behaviour

In the concurrent write test one job fulfilled and one rejected. The file
contained the complete contents supplied by the winner. Either job could win.

## Application considerations

Use an exclusive create for a destination that should be claimed once. Treat a
create conflict as an expected outcome. This fixture covers a local filesystem,
where the exclusive flag is meaningful.
