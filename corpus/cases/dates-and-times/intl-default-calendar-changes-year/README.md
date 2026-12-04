# Intl.DateTimeFormat can display year 2567 for a 2024 instant

The Thai locale can display Gregorian year `2024` as Buddhist year `2567`.
`Intl.DateTimeFormat` chooses a calendar from locale data unless the caller
provides a calendar option.

## Observed behaviour

For the same UTC instant, Node resolved the Thai formatter’s default to
`buddhist`. Selecting `gregory` produced `2024`. The test reads the year field
and selects Latin digits so typography and era suffixes play no role.

## Application considerations

Let the locale choose the calendar when the display should follow the reader’s
conventions. Set `calendar: "gregory"` when a form or report specifically calls
for a Gregorian year. Store and exchange the timestamp independently of its
display format.
