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

A profile form can start with an unset `nickname`. For a patch endpoint
where omission means “leave unchanged”, assigning `undefined` sends no update.
Sending an explicit `null` can mean “clear this value” if the endpoint supports
it. Test the JSON body that reaches the API. If an array needs to
distinguish two kinds of empty entry, give them distinct JSON representations.
