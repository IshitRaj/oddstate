# Why fetch() does not throw on HTTP 404

A server can reply with HTTP `404 Not Found`. `await fetch(url)` returns that
response with `response.ok` set to `false`. A network failure rejects the
promise. Reading the body can also fail after a response arrives.

## A missing product or a connection error?

A product page uses `catch` to show “Product not found”. Compare what happens
when the shop replies with a 404 and when the connection fails before the shop
can reply.

Save each example separately as `example.mjs` and run `node example.mjs` with
Node.js 24+. The first uses `undici@7.30.2`, included in this repository’s
dependencies. Its `MockAgent` supplies both outcomes locally and blocks network
access.

```js
import { MockAgent } from "undici";

const mock = new MockAgent();
mock.disableNetConnect();
const pool = mock.get("https://shop.example");
const url = "https://shop.example/products/42";
pool.intercept({ path: "/products/42" }).reply(404, "Product not found");
pool.intercept({ path: "/products/42" }).replyWithError(new Error("offline"));

try {
  const response = await fetch(url, { dispatcher: mock });
  console.log(response.status, response.ok); // 404 false
  console.log(await response.text()); // Product not found

  try {
    await fetch(url, { dispatcher: mock });
  } catch (error) {
    console.log(error.name); // TypeError
  }
} finally {
  await mock.close();
}
```

## Three decisions in a request

1. **Did a response arrive?** The
   [Fetch standard](https://fetch.spec.whatwg.org/#fetch-method) specifies a
   `TypeError` for network errors. Cancellation can also reject a request, and a
   browser can block access to a response from another origin. A rejection alone
   cannot tell you the device is offline.
2. **What status did the server return?** `response.ok` covers 200 through 299.
   A missing product might deserve a normal “unavailable” message, while a 503
   may call for a retry later.
3. **Can you read the body?** The connection can break after the headers arrive.
   Even if all bytes arrive, `response.json()` rejects if those bytes contain
   invalid JSON.

## Give 404 an explicit application meaning

Suppose the catalogue promises a JSON object for a found product and uses `404`
for absence. This example uses local responses to try that policy with a missing
product, a valid product, a server error and malformed JSON.

```js
async function readProduct(response) {
  if (response.status === 404) {
    await response.body?.cancel();
    return null;
  }
  if (!response.ok) {
    await response.body?.cancel();
    throw new Error(`Product request failed: HTTP ${response.status}`);
  }
  return response.json();
}

console.log(
  await readProduct(new Response("Product not found", { status: 404 })),
);
// null
console.log((await readProduct(Response.json({ id: "42" }))).id); // 42
try {
  await readProduct(new Response("unavailable", { status: 503 }));
} catch (error) {
  console.log(error.message); // Product request failed: HTTP 503
}
try {
  await readProduct(new Response("not JSON", { status: 200 }));
} catch (error) {
  console.log(error.name); // SyntaxError
}
```

Pass the result of `await fetch(url)` to `readProduct`. The function cancels
bodies it won’t use and lets parsing errors reach the caller. Validate the
product fields before displaying them. If the endpoint can also succeed without
a body,
[handle 204 before calling response.json()](https://oddstate.dev/cases/response-json-no-content).
