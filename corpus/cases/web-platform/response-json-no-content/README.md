# Why response.json() fails on a 204 response

HTTP `204 No Content` is successful but has no body to parse. `response.json()`
therefore rejects with `SyntaxError`. An empty body is different from a body
containing the JSON literal `null`.

## Deleting an item without returning JSON

Consider a task API that replies with `204` after deleting an item. A client
that parses every successful response as JSON can report a parsing error even
though the delete succeeded.

Save each example separately as `example.mjs` and run `node example.mjs` with
Node.js 24+. Local `Response` objects isolate parsing from the network.

```js
const response = new Response(null, { status: 204 });
console.log(response.ok, response.body === null); // true true
try {
  await response.json();
} catch (error) {
  console.log(error.name); // SyntaxError
}
console.log(await new Response("null", { status: 200 }).json()); // null
```

## No bytes versus four bytes

The
[HTTP definition of 204](https://www.rfc-editor.org/rfc/rfc9110.html#section-15.3.5)
rules out a response body. When the body is absent,
[Fetch passes an empty sequence of bytes to the JSON parser](https://fetch.spec.whatwg.org/#concept-body-consume-body).
Empty input is invalid JSON.

Compare the arguments to `new Response`. Passing `null` creates no body. Passing
the string `"null"` supplies four bytes that form a complete JSON value. The
parser reads them and returns JavaScript `null`.

A JSON `Content-Type` header cannot supply missing bytes. A missing
`Content-Length` header alone cannot tell you whether the body is empty.

## Handle 204 before parsing

For an endpoint that permits `204` or a JSON success body, branch on status
before consuming the body. This example returns `undefined` for no content and
preserves a real JSON `null`. It deliberately lets invalid JSON fail.

```js
async function readJsonOrNoContent(response) {
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`Request failed: HTTP ${response.status}`);
  }
  if (response.status === 204) {
    return undefined;
  }
  return response.json();
}

console.log(await readJsonOrNoContent(new Response(null, { status: 204 })));
// undefined
console.log(await readJsonOrNoContent(new Response("null"))); // null
console.log((await readJsonOrNoContent(Response.json({ saved: true }))).saved);
// true
try {
  await readJsonOrNoContent(new Response("broken JSON"));
} catch (error) {
  console.log(error.name); // SyntaxError
}
try {
  await readJsonOrNoContent(new Response("unavailable", { status: 503 }));
} catch (error) {
  console.log(error.message); // Request failed: HTTP 503
}
```

In an app, pass the result of `await fetch(url)` to this function and validate
any parsed value before using it. If an endpoint promises JSON with status
`200`, an empty `200` is a contract failure here. Catching every parsing error
and returning `null` would conceal that failure. A text endpoint, a `HEAD`
request or an API that allows other successful responses without a body needs a
different policy.

Keep [HTTP status handling](https://oddstate.dev/cases/fetch-http-error)
separate from parsing. If the same code throws `TypeError` while reading a
response with a body, check
[whether another reader has locked or consumed the stream](https://oddstate.dev/cases/response-body-lock-versus-disturbed).
