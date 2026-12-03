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

When a temporary file or directory belongs inside a managed storage area, test
its actual parent before relying on cleanup that only covers that area. Use the
host separator when constructing the prefix.
