# Response.json() rejects on a successful 204 response

A successful `204 No Content` response has no content for `response.json()`
to parse. Fetch applies JSON parsing to an empty byte sequence for an absent
body. The JSON literal `null` requires four bytes, so a response carrying
that literal parses differently.

## Observed behaviour

Node’s `Response.ok` was true for both fixtures. The `204` had
`response.body === null` and `json()` rejected with `SyntaxError`.
The `200` had a body stream and `json()` resolved to JavaScript `null`.

## Application considerations

If a DELETE or update endpoint documents `204`, branch on that status
before decoding the response. Keep parsing the statuses that promise JSON. This lets errors in those bodies
surface instead of treating all parse failures as an empty response.
