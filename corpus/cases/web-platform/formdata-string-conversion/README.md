# Why FormData sends false as a truthy string

A profile update can turn notifications on when the form says `false`.
JavaScript treats every non-empty string as true in a condition, including the
five letters in "false".

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { enabled: false };
const form = new FormData();
form.set("alerts", String(input.enabled));
const value = form.get("alerts");
assert.equal(Boolean(value), true);
assert.equal(value === "true", false);
assert.equal(value, "false");
assert.equal(form.get("missing"), null);
```

## Read the value before testing it

The text field contains the string produced from the setting. A missing field
gives `null`. A simple truth test confuses a present false value with a request
to enable notifications.

If the sender promises "true" or "false", check for those exact strings and
handle missing or unexpected values separately. A native checkbox can omit its
field entirely when unchecked, so agree on what absence means.
