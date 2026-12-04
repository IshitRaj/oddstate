# A Unicode HTTPS hostname serialises as ASCII in new URL()

Parsing `https://BÜCHER.example/catalogue` gives `xn--bcher-kva.example` as the
hostname. For HTTPS, the WHATWG host parser applies domain-to-ASCII conversion
before serialisation. Punycode provides an ASCII spelling for the non-ASCII
label, with the `xn--` prefix marking that spelling.

## Observed behaviour

Node produced identical canonical URLs and origins for the Unicode input and its
ASCII Punycode spelling. The plain `bucher.example` control remained a different
domain. `domainToUnicode()` decoded the canonical hostname for display.

## Application considerations

If application keys represent parsed URL origins, derive them from `URL.origin`
consistently. Preserve the user’s original spelling separately when it matters
for display.
