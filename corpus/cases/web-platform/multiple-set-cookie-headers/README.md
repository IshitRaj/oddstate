# Multiple Set-Cookie headers cannot be split on commas

Two `Set-Cookie` fields can look like three pieces when split on commas. The
expiry date `Wed, 21 Oct 2037 07:28:00 GMT` already contains a comma.
Server-side `headers.getSetCookie()` preserves the two complete values.

## Forwarding two cookies with different lifetimes

A server needs to forward a cookie named `session` and a cookie named `theme`.
Despite its name, `session` has an explicit expiry date. The `theme` cookie has
no expiry. Splitting the combined text cuts the first value immediately after
`Wed`.

Run `node example.mjs` in Node.js 24+. The example constructs headers locally.

```js
const incoming = new Headers();
incoming.append(
  "Set-Cookie",
  "session=example; Expires=Wed, 21 Oct 2037 07:28:00 GMT; Path=/",
);
incoming.append("Set-Cookie", "theme=dark; Path=/");
console.log(incoming.get("Set-Cookie").split(",").length); // 3

const outgoing = new Headers();
for (const cookie of incoming.getSetCookie()) {
  outgoing.append("Set-Cookie", cookie);
}
console.log(outgoing.getSetCookie().length); // 2
console.log(outgoing.getSetCookie()[0]);
// session=example; Expires=Wed, 21 Oct 2037 07:28:00 GMT; Path=/
```

## Preserve each field as it arrives

`getSetCookie` returns a list, so the code never needs to guess which commas
separate fields. `append` adds each field without overwriting the earlier one.
Use a server response API that writes the values separately.

Browser Fetch hides `Set-Cookie` on network responses from page scripts. Read
and forward these fields on the server. When forwarding a response body as well,
check
[whether Fetch has already decompressed it](https://oddstate.dev/cases/fetch-decoded-body-content-length)
before copying its headers.
