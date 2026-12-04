# Adding 24 hours can change tomorrow’s local time

A daily reminder set for `09:00` in New York on 9 March 2024 moves to
`10:00` the next morning if the app adds 24 elapsed hours. New York’s clock
jumps ahead by an hour that night, so the next local `09:00` arrives after
only 23 elapsed hours. Adding one local day with `setDate()` keeps the reminder
at `09:00` in this example because the method works with local calendar fields.

## Observed behaviour

In Node with `America/New_York` selected, the next local `09:00` was 23 elapsed
hours away at the spring transition and 25 at the autumn transition. Adding
24 hours reached `10:00` in spring and `08:00` in autumn.

## Application considerations

Schedule a daily reminder by local date and time in its intended time zone.
Use elapsed time for a requirement such as “24 hours after the previous event”.
`Date.setDate()` uses the runtime’s local zone. A reminder that falls inside
a clock change also needs a policy for gaps and repeated times.
