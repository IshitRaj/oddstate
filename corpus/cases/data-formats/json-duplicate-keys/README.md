# JSON.parse() keeps the last value for duplicate keys

`JSON.parse('{"quantity":1,"quantity":3}')` returns an object with
`quantity: 3`. ECMAScript gives later values precedence when a JSON object
repeats a property name. RFC 8259 recommends unique names for interoperability.
Different parsers can handle duplicates differently.

## Observed behaviour

Node kept the final quantity from the raw JSON fixture. Its reviver saw
only the surviving value, so it could not identify the two occurrences.
Copy the input as raw text. Parsing it and writing it back removes the
duplicate that makes the fixture useful.

## Application considerations

When duplicate keys are invalid for an import or an API, check the original
payload with a parser that can detect them. Validation of the object returned
by `JSON.parse()` only sees the surviving property.
