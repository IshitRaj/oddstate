# Why Fetch can return more bytes than Content-Length

A gzip response can report `Content-Length: 51` while `response.arrayBuffer()`
returns 312 bytes. Node's Fetch decodes the body but can leave the original
length and encoding in the headers.

## A progress bar that reaches 612%

A progress bar that divides the 312 decoded bytes by the 51 compressed bytes in
the fixture would show about 612% at completion. To get a useful percentage, the
number of bytes read and the expected total must describe the same form of the
data.

Run `node example.mjs` with Node.js 24+ and `undici@7.30.2` installed. The mock
answers locally with real gzip data and blocks network access.

```js
import { gzipSync } from "node:zlib";
import { MockAgent } from "undici";

const mock = new MockAgent();
mock.disableNetConnect();
const origin = "https://example.test";
const text = "line: subscription active\n".repeat(12);
const compressed = gzipSync(text);
mock
  .get(origin)
  .intercept({ path: "/log" })
  .reply(200, compressed, {
    headers: {
      "content-encoding": "gzip",
      "content-length": String(compressed.length),
    },
  });

try {
  const response = await fetch(origin + "/log", { dispatcher: mock });
  const body = await response.arrayBuffer();
  console.log(response.headers.get("content-encoding")); // gzip
  console.log(
    Number(response.headers.get("content-length")) === compressed.length,
  ); // true
  console.log(body.byteLength); // 312
  console.log(new TextDecoder().decode(body) === text); // true
  const outgoing = new Response(body);
  console.log(outgoing.headers.has("content-encoding")); // false
} finally {
  await mock.close();
}
```

## Match the measurement to the body

Compression settings can change the size of the gzip file. The example compares
the header with the size it actually produced. The full test also compares an
uncompressed response, where the two counts agree.

If you only know the decoded byte count so far, display that count without a
percentage. When forwarding decoded data, drop the old `Content-Encoding` and
either omit `Content-Length` or recalculate it. The new response above has no
encoding header, so its reader won’t
[try to decompress the body as gzip](https://oddstate.dev/cases/gzip-concatenated-members)
again.
