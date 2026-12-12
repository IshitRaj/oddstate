# Why SQLite can accept an invoice with a missing customer

A foreign key declaration is shared by everyone opening a SQLite file. Whether
SQLite checks a new invoice against its customer depends on the connection doing
the writing.

## An importer with checks switched off

A foreign key links one table to another. Here every non-NULL customer ID on an
invoice must identify a customer. Suppose the main application checks customer
IDs but a separate importer opens the file with checks disabled. An invoice for
customer 404 can enter the database even though that customer is missing.

Run `node example.mjs` with Node.js 24+. This uses one in-memory connection to
show both settings in turn. The full test opens two connections to the same
file.

```js
import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync(":memory:");
db.exec("CREATE TABLE customers(id INTEGER PRIMARY KEY)");
db.exec("CREATE TABLE invoices(customer INTEGER REFERENCES customers(id))");
const insert = "INSERT INTO invoices VALUES (404)";

db.exec("PRAGMA foreign_keys = ON");
try {
  db.exec(insert);
} catch (error) {
  console.log(error.errcode); // 787
}
db.exec("PRAGMA foreign_keys = OFF");
db.exec(insert);
db.exec("PRAGMA foreign_keys = ON");
console.log(db.prepare("PRAGMA foreign_keys").get().foreign_keys); // 1
console.log(db.prepare("PRAGMA foreign_key_check").all().length); // 1
db.close();
```

## Check each connection before the first transaction

The first insert fails with code `787`, a foreign key violation. After checks
are switched off, the same insert succeeds. The two `1` results mean different
things. Enforcement is back on, and one invoice still has no customer.

A `PRAGMA` is a SQLite setting or query. Set and confirm `foreign_keys` when
opening each application, pool or import connection. Changing it inside a
transaction has no effect.

Use `foreign_key_check` to find existing violations and decide how to repair
them. Enforcement also affects
[what happens to invoices when an account is replaced](https://oddstate.dev/cases/sqlite-replace-cascades-delete).
