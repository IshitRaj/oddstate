# Windows mode converts a hosted file URL to a UNC path

In Windows mode, `file://nas/exports/orders.csv` converts to
`\\nas\exports\orders.csv`. That UNC path names a file on a share. Node’s POSIX
conversion rejects the same non-local host.

## Observed behaviour

The explicit Windows option produced a UNC path for the hosted URL and a drive
path for the local URL. The explicit POSIX option rejected the hosted URL and
returned `/C:/exports/orders.csv` for the local one.

## Application considerations

Convert stored file URLs according to the environment that will use the path. A
path can parse successfully in its target grammar even when the named file or
share is unavailable.
