# Multiple Set-Cookie headers cannot be split on commas

`Expires=Wed, 21 Oct 2037 07:28:00 GMT` contains a comma inside a single
`Set-Cookie` field. Splitting a combined header string on commas breaks that
date apart. The Fetch API’s `Headers.getSetCookie()` gives you the
individual field values directly.

## Observed behaviour

Node’s `Headers` exposed both complete values via `getSetCookie()`.
Splitting the string from `get("Set-Cookie")` produced three fragments
instead of two values because it split the expiry date.

## Application considerations

When forwarding response cookies on the server, iterate over
`headers.getSetCookie()` and append one `Set-Cookie` field for each value. Browser Fetch filters `Set-Cookie` from the response headers
made available to page scripts, so these assertions use server-side
`Headers`.
