# fetch() resolves on HTTP 404

When an endpoint returns HTTP `404`, `await fetch(url)` gives you a
`Response` with `ok === false`. Fetch considers status codes 200 through
299 to be OK. An HTTP error status still produces a response. A network
error rejects the promise instead.

## Observed behaviour

Using an offline dispatcher, Node’s global `fetch()` fulfilled with a
`404` response and the body `"Product not found"`. When the dispatcher
simulated a transport error for the same URL, `fetch()` rejected with
`TypeError`. The test uses no live endpoint.

## Application considerations

Check `response.ok` or the endpoint’s expected status codes before treating
the body as a successful result. Handle network failures separately. A missing
product may call for an empty state, while a connection failure may
call for a retry.
