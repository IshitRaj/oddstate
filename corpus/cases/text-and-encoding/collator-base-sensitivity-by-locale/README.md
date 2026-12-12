# Why Intl.Collator sorts ä differently in German and Swedish

With `sensitivity: "base"`, a German comparison can treat `a` and `ä` as equal.
A Swedish comparison keeps them distinct and places `ä` after `z`.

## Where should Ähre appear in a list?

A catalogue may need both alphabetical order and a search that ignores some
accents. Collation is the set of rules for comparing and ordering text. At base
sensitivity the comparison ignores differences such as case. The locale
determines whether an accent marks a different letter.

Run `node example.mjs` on Node.js 24+ with German and Swedish locale data. The
full test recorded this behaviour with ICU 79.1 and CLDR 49.0. Different locale
data can change the observed order.

```js
const words = ["Zoll", "Ähre", "Apfel"];
for (const locale of ["de", "sv"]) {
  const order = new Intl.Collator(locale, { sensitivity: "base" });
  console.log(locale, Math.sign(order.compare("a", "ä")));
  console.log(words.toSorted(order.compare).join(", "));
}
// de 0
// Ähre, Apfel, Zoll
// sv -1
// Apfel, Zoll, Ähre
```

## What does equal mean here?

Zero means the letters compare equally under that rule. A negative result puts
the first letter earlier. The comparison can return any negative number for
“comes before”. `Math.sign` turns that into `-1`. In German the comparison moves
on to `h` and `p`, so `Ähre` comes before `Apfel`. In Swedish the first letter
already puts `Ähre` after `Zoll`.

Choose a locale for the people searching the catalogue. Stripping accents from
every word would also merge distinct Swedish letters. Keep original spellings
for display and decide separately how to
[compare stored Unicode keys](https://oddstate.dev/cases/unicode-normalized-keys).
