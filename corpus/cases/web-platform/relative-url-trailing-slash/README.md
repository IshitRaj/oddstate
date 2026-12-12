# new URL() drops the last base segment without a trailing slash

`new URL("users", "https://example.com/api/v1")` gives
`https://example.com/api/users`. Add a trailing slash to the base to keep `v1`
when resolving that relative path.

## Where did the API version go?

An API client should fetch `/api/v1/users`. Its configuration includes the
version, yet the request goes to `/api/users`. Compare the URL paths with and
without a slash after `v1`.

Run `node example.mjs` with Node.js 24+. These calls build URLs without making
requests.

```js
const base = "https://example.com/api/v1";
console.log(new URL("users", base).pathname); // /api/users
const directory = new URL(base + "/");
console.log(new URL("users", directory).pathname); // /api/v1/users
console.log(new URL("/users", directory).pathname); // /users
```

## Which slash changes the destination?

Without the trailing slash, the last segment is `v1`. With the slash, the last
segment is empty, so replacing it leaves the version intact. A leading slash on
the endpoint has a different effect. It starts from the root of the host and
replaces the entire path.

For a directory-style base, store the trailing slash in the configuration and
use relative endpoint names. The example appends a slash to a known simple path.
If the base already contains `?`, adding a slash at the end changes the query
instead. Edit the URL’s `pathname` to change the path. Check the resulting URL
in tests because
[the wrong endpoint can return a 404 without Fetch throwing](https://oddstate.dev/cases/fetch-http-error).
