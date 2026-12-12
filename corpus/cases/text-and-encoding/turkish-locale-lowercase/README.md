# Turkish dotted and dotless I change lowercase matching

`"I".toLowerCase()` gives `i`. Turkish `"I".toLocaleLowerCase("tr")` gives the
dotless `ı`. The uppercase partner of dotted `i` in Turkish is `İ`.

## Why a city lookup misses İstanbul

A city directory might store lowercase names as lookup keys. Default lowercasing
turns the `İ` in `İstanbul` into two code points, an `i` and a separate dot
above it. Typing `istanbul` supplies only the `i`, so the stored key and the
search text differ.

Run `node example.mjs` on Node.js 24+ with Turkish locale data.

```js
const city = "İstanbul";
console.log(city.toLowerCase() === "istanbul"); // false
console.log("İ".toLowerCase() === "i\u0307"); // true

const key = (name) => name.toLocaleLowerCase("tr");
const cities = new Map([[key(city), city]]);
console.log(cities.get(key("istanbul"))); // İstanbul
console.log(["I", "İ", "i", "ı"].map(key).join(",")); // ı,i,i,ı
console.log(key("Istanbul") === key(city)); // false
```

## Match the rules to the text

The Turkish rule keeps the dotted pair together and the dotless pair together.
The same function must run when adding a key and when looking it up. The last
line shows why it still matters which capital letter the source used.

Lowercasing and Unicode case folding are different operations. Case folding
produces a common form for comparisons that ignore case. For a search that
follows a reader’s language, consider
[locale-aware comparison](https://oddstate.dev/cases/collator-base-sensitivity-by-locale).
For machine identifiers, keep the comparison rule stable when the reader changes
language.
