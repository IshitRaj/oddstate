# Why editing URL.searchParams also changes the URL

A pagination preview changes a saved link from page 1 to page 2. Reading
`url.searchParams` gives you a way to edit the URL itself. Assigning the list to
a new variable keeps that connection.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { link: "https://example.org/items?page=1", next: "2" };
const original = new URL(input.link);
const live = original.searchParams;
live.set("page", input.next);
assert.equal(original.search, "?page=2");
const draft = new URLSearchParams(live);
draft.set("page", "3");
assert.equal(draft.toString(), "page=3");
assert.equal(original.search, "?page=2");
```

## Which list owns the edit?

The first change goes straight into the URL. The constructor then copies the
current entries into an independent list. Changing this new list leaves the
original address on page 2.

Copy the parameters before editing a draft. To preview the complete address,
copy the URL with `new URL(original.href)` and edit that copy. Keep the live
list when you do want a change to appear in the address immediately.
