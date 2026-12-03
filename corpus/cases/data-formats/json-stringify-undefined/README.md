# JSON.stringify() omits undefined object properties

`JSON.stringify({ nickname: undefined })` produces `{}`.
`JSON.stringify([undefined])` produces `[null]`. ECMAScript leaves
undefined properties out of JSON objects and writes `null` at undefined
array positions, keeping the array’s length and ordering.

## Observed behaviour

Node omitted the object property set to `undefined` and kept the same
property when set to `null`. In the array, the undefined entry came out
as `null` between the two strings. The input fixture describes where to
insert `undefined` in JavaScript because JSON has no `undefined` literal.

## Application considerations

A patch endpoint might treat an omitted property as “leave unchanged” and
`null` as “clear this value”. Construct the payload to match the endpoint’s
contract, and check the serialised request in tests. If an array needs to
distinguish two kinds of empty entry, give them distinct JSON representations.
