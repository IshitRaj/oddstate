# Fetch turns a POST into GET on 303 and preserves it on 307

After a form POST, Fetch follows `303 See Other` with a GET and no body. A
`307 Temporary Redirect` keeps the POST method and sends the body again if it
can be replayed.

## Show a receipt or move the submission?

A checkout can redirect to a receipt after accepting an order. A different
redirect might move an old form endpoint to a new one that still needs the
quantity. The destination URL alone cannot tell Fetch which action to take.

Run `node example.mjs` in a Node.js 24+ project with `undici@7.30.2` installed.
The offline mock matches the destination method and reports the body it
received.

```js
import { MockAgent } from "undici";

const mock = new MockAgent();
mock.disableNetConnect();
const origin = "https://example.test";
const pool = mock.get(origin);
try {
  for (const [status, to, method] of [
    [303, "/receipt", "GET"],
    [307, "/new-submit", "POST"],
  ]) {
    pool
      .intercept({ path: "/submit", method: "POST", body: "quantity=2" })
      .reply(status, "", { headers: { location: to } });
    pool
      .intercept({ path: to, method })
      .reply(
        200,
        (request) => request.method + " " + (request.body ?? "empty"),
      );

    const result = await fetch(origin + "/submit", {
      method: "POST",
      body: "quantity=2",
      dispatcher: mock,
    });
    console.log(status, await result.text());
  }
} finally {
  await mock.close();
}
// 303 GET empty
// 307 POST quantity=2
```

## Test what the destination receives

The mock prints `empty` when it sees no request body. After the 303, the receipt
page gets a GET. After the 307, the new endpoint gets the full `quantity=2`
submission. Use 307 only when the destination should process that submission.

A string can be sent again. A one-use stream may make the 307 fail. Check the
destination method and body as well as
[the final HTTP status](https://oddstate.dev/cases/fetch-http-error) when moving
an endpoint.
