# A Node message channel drops custom class prototypes

Sending an `Invoice` instance through a Node `MessagePort` can preserve its own
ID while losing access to `invoice.label`. Structured cloning copies eligible
own properties. The custom prototype that supplies the getter is absent on the
receiver.

## Observed behaviour

The sender’s getter produced `invoice/N31`. The receiver got a plain object with
the same ID and a `Date` with the same timestamp, without a `label` property.

## Application considerations

Send explicit records over worker boundaries. Reconstruct an instance at the
receiver if worker code needs its class methods, or send computed fields as own
data when they are part of the message contract.
