# Why Unicode NFKC can change a product code

The labels A① and A1 can collapse into a single catalogue entry. NFKC treats the
circle as a difference in presentation and returns the plain digit.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { labels: ["A①", "A1"] };
const canonical = input.labels.map((label) => label.normalize("NFC"));
const folded = input.labels.map((label) => label.normalize("NFKC"));
assert.equal(new Set(canonical).size, 2);
assert.deepEqual(folded, ["A1", "A1"]);
assert.equal(new Set(folded).size, 1);
```

## Which differences should survive?

NFC brings canonically equivalent spellings together. NFKC goes further and
removes some distinctions used for formatting or compatibility. A Set of the two
NFKC keys therefore has only one member.

For a search box you might want both labels to match. For a product ID they may
identify different items. Store the originals and check for collisions before
enforcing uniqueness on a normalised key.
