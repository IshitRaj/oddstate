# Fetch turns a POST into GET on 303 and preserves it on 307

Following a `303 See Other` after a form POST sends a GET to the new
URL. Following a `307 Temporary Redirect` sends another POST with the
original body when Fetch can replay it. The server’s chosen status changes
what reaches the destination even when the client code stays the same.

## Observed behaviour

The first request was a POST with `quantity=2` in both runs. The offline
fixture checked the next request sent by Node’s `fetch()`.

- `303`: `GET /receipt`, with no request body.
- `307`: `POST /new-submit`, with `quantity=2` in the body.

## Application considerations

Use `303` when the next request retrieves a receipt or results page.
Use `307` when the new endpoint should receive the original submission.
Test the destination method and body when migrating an endpoint. This
fixture uses a replayable string. A `307` can fail if the original body is a stream that Fetch cannot replay.
