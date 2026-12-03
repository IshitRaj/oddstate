# JSON Merge Patch replaces whole arrays

A JSON Merge Patch with `"channels":["push"]` replaces the complete channel
list. A patch with `"view":{"theme":"dark"}` updates the theme while preserving
other members of that object. RFC 7396 applies recursive merging to object
members and treats arrays as whole values.

## Observed behaviour

SQLite’s `json_patch()` retained the existing density alongside the new theme.
The channel list in the result contained only `push`.

## Application considerations

Use merge patch when the caller supplies the desired full array. If a client
sends only a newly selected channel expecting the update to keep the old ones,
expose an operation that appends individual choices.
