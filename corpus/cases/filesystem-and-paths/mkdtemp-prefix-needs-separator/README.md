# mkdtemp() appends to its prefix and can create a sibling

Given an existing directory named `cache`, `mkdtemp(cachePath)` can create a
sibling named `cacheRANDOM`. The function appends characters to the supplied
prefix. Passing `cachePath` followed by the platform separator puts the suffix
inside `cache`.

## Observed behaviour

In Node, the bare prefix produced a child of the containing directory whose
basename started with `cache`. The prefix ending in a separator produced a
directory directly under `cache`.

## Application considerations

When cleanup only scans the managed cache directory, a sibling will be left
behind. Pass `cachePath + path.sep` to put the random name inside the cache, or
use `path.join(cachePath, "job-")` to add a name prefix within that directory.
