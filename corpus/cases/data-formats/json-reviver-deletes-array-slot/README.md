# Why a JSON.parse() reviver leaves an empty array slot

Deleting the middle entry of `["A10",null,"A12"]` with a `JSON.parse()` reviver
leaves an array of length three. `map()` visits only two positions.

## Drawing a row of seats

Imagine three seats with the middle one vacant. A reviver is a function that
gets a chance to replace each parsed value. Returning `undefined` for vacant
seats might look like a way to shorten the list.

Run `node example.mjs` with Node.js 24+.

```js
const text = '["A10",null,"A12"]';
const seats = JSON.parse(text, (key, value) => value ?? undefined);
console.log(seats.length); // 3
console.log(Object.hasOwn(seats, 1)); // false
const labels = seats.map((seat, index) => index + "=" + seat);
console.log(labels.join("|")); // 0=A10||2=A12
console.log(JSON.stringify(seats)); // ["A10",null,"A12"]

const plan = JSON.parse(text);
console.log(Object.hasOwn(plan, 1)); // true
const occupied = plan.filter((seat) => seat !== null);
console.log(occupied[1]); // A12
```

## Do positions carry meaning?

An explicit `null` is a value at index 1. Deleting that property leaves a hole,
a position with no entry. Index 2 still holds A12. Here `map()` creates labels
for seats 0 and 2. The two adjacent separators in `0=A10||2=A12` mark the
missing label.

Keep `null` when the positions matter. Filter after parsing for a compact list
of occupants where moving A12 is intentional. A JSON round trip can hide the
difference because
[array gaps and undefined entries become null](https://oddstate.dev/cases/json-stringify-undefined).
