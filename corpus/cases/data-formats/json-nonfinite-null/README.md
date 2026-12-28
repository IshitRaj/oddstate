# Why JSON.stringify() turns NaN and Infinity into null

Divide a success count by zero attempts and the result can be NaN or Infinity.
In a JSON report both arrive as `null`. The reader cannot tell a calculation
failure from a deliberately empty field.

Save this as `example.mjs` and run `node example.mjs` with Node.js 24 or later.
A passing test prints nothing.

```js
import assert from "node:assert/strict";

const input = { attempts: 0, successes: 1 };
const rates = [0 / input.attempts, input.successes / input.attempts, 1 / 2];
assert.ok(Number.isNaN(rates[0]));
assert.equal(rates[1], Infinity);
assert.equal(JSON.stringify(rates), "[null,null,0.5]");
assert.deepEqual(rates.map(Number.isFinite), [false, false, true]);
assert.equal(Number.isFinite(0), true);
```

## Check the rate before sending it

Zero divided by zero gives NaN. One divided by zero gives Infinity. The third
rate, one half, survives unchanged. `Number.isFinite()` catches both invalid
results while accepting zero.

If no attempts means the rate is unknown, send a reason alongside the null. If a
positive success count with no attempts means your counters disagree, report
that separately before writing JSON.
