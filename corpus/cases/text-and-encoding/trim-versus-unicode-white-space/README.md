# String.trim() and Unicode White_Space remove different characters

`String.trim()` retains a NEXT LINE character (NEL, U+0085) at the edge of a
field. A regular expression using Unicode’s `White_Space` property removes it.
For U+FEFF, the byte order mark (BOM) character in decoded text, the two rules
reverse.

## Observed behaviour

Node trimmed non-breaking space (NBSP, U+00A0) with both rules. It removed NEL
only with `\p{White_Space}` and removed the BOM only with `trim()`. ECMAScript
defines its own whitespace set for string trimming.

## Application considerations

Pick the rule specified by the input format. For example, a field containing
only U+0085 still looks non-empty after `trim()`. If the importer strips
Unicode `White_Space` first, that same field becomes empty. Test both NEL and
the BOM when a validator and importer use different whitespace rules.
