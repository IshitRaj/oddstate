# Why a class getter disappears in a Node worker message

Sending an `Invoice` through a Node message channel can preserve its ID but lose
`invoice.label`. The receiver gets a plain object without the custom class
prototype that supplied the label.

## Where did the printed label go?

A worker preparing invoices for printing needs a label for each invoice. A
getter looks like a field when you read it, but here the class defines it on its
prototype, the object where instances look up shared behaviour.

Run `node example.mjs` on Node.js 24+. A `MessageChannel` uses two connected
ports so the example can send a message within one process.

```js
import { MessageChannel } from "node:worker_threads";
import { once } from "node:events";

class Invoice {
  constructor(id) {
    this.id = id;
  }
  get label() {
    return "invoice/" + this.id;
  }
}

const invoice = new Invoice("N31");
const { port1, port2 } = new MessageChannel();
try {
  const next = once(port2, "message");
  port1.postMessage({ invoice, label: invoice.label, at: new Date(0) });
  const [record] = await next;
  console.log(record.invoice.id, record.invoice.label); // N31 undefined
  console.log(record.invoice instanceof Invoice); // false
  console.log(record.at instanceof Date, record.at.getTime()); // true 0
  console.log(record.label); // invoice/N31
} finally {
  port1.close();
  port2.close();
}
```

## Send the data the receiver needs

Node uses a copying process called structured cloning. It copies `id` because
the constructor stored it directly on the invoice. It has special handling for
built-in types such as `Date`, but it does not recreate the custom prototype.
The example reads `invoice.label` on the sender and includes that string as a
separate field in the message.

Send a computed label when the receiver only displays it. If it must follow
later edits, validate the incoming fields and reconstruct the instance there.
Binary fields also need a choice between
[copying and transferring storage](https://oddstate.dev/cases/structured-clone-transfers-buffer).
