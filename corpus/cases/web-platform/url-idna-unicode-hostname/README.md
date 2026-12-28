# Why new URL() converts Unicode domains to Punycode

`new URL("https://BÜCHER.example/catalogue").hostname` returns
`xn--bcher-kva.example`. The Unicode and ASCII names identify the same HTTPS
host. Replacing `ü` with `u` would point to a different host.

## Two bookmarks for the same site

A bookmark manager might group pages by site. Comparing the original text gives
two entries when one person types the Unicode name and another pastes the ASCII
spelling.

Run `node example.mjs` with Node.js 24+. Parsing and converting the names
requires no network access.

```js
import { domainToUnicode } from "node:url";

const typed = new URL("https://BÜCHER.example/catalogue");
const pasted = new URL("https://xn--bcher-kva.example/catalogue");
const plain = new URL("https://bucher.example/catalogue");
console.log(typed.hostname); // xn--bcher-kva.example
console.log(typed.href === pasted.href); // true
console.log(typed.origin === pasted.origin); // true
console.log(typed.origin === plain.origin); // false
console.log(domainToUnicode(typed.hostname)); // bücher.example
```

## Which part should be the key?

A label is one part of a domain name between dots. For HTTPS, the URL parser
converts labels to ASCII. It maps `BÜCHER` to lowercase and uses Punycode to
produce `xn--bcher-kva`. Converting back gives a readable lowercase name but
cannot restore the original capitalisation.

Use `origin` to group by scheme, host and port. It leaves out the page path, so
it would merge distinct bookmarks if used as a page ID. Keep the full URL for
individual pages and save the original input if its spelling matters.
[Query text can also change when a URL is rewritten](https://oddstate.dev/cases/search-params-reserialisation).
