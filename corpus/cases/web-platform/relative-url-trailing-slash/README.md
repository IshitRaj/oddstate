# new URL() drops the last base segment without a trailing slash

`new URL("users", "https://example.com/api/v1")` yields
`https://example.com/api/users`. When resolving a relative path against
an HTTPS base, the URL parser removes the last base path segment before
appending the new path. With a trailing slash, that last segment is empty.

## Observed behaviour

In Node, resolving `users` kept the `v1` segment only when the base
ended in `/api/v1/`. The fixture differs by one slash and records the
resulting full URL in each case.

## Application considerations

If an API client accepts a base URL as a directory prefix, define it
with a trailing slash. Test a base that includes a version path so a
missing slash cannot silently direct requests to a different endpoint.
