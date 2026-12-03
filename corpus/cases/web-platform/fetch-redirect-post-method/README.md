# Fetch turns a POST into GET on 303 and preserves it on 307

Following a `303 See Other` after a form POST sends a GET to the new
URL. Following a `307 Temporary Redirect` sends another POST with the
original body when Fetch can replay it. The server’s chosen status changes
what reaches the destination even when the client code stays the same.

## Observed behaviour

An offline dispatcher observed a bodyless GET at `/receipt` after a
`303` and a POST carrying `quantity=2` at `/new-submit` after a `307`.
Node’s global `fetch()` followed each redirect to the expected destination.

## Application considerations

Use `303` when the next request retrieves a receipt or results page.
Use `307` when the new endpoint should receive the original submission.
Test the destination method and body when migrating an endpoint. This
fixture uses a replayable string. A one-shot request stream has different
replay constraints.
