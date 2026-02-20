# 🧠 PART 1 — SQL From Absolute Zero

## What is SQL?

SQL = Structured Query Language

Instead of storing JSON documents (Mongo),  
you store structured rows inside tables.

---

# 🏗 Database Structure Hierarchy

```
Database
   └── Tables
         └── Rows
               └── Columns
```

Example:

### users table

|id|email|created_at|
|---|---|---|
|1|[om@mail.com](mailto:om@mail.com)|2026-02-19|

---

# 🧱 PART 2 — Creating Tables (Schema Design)

Schema = structure of table.

---

## Basic Table Syntax

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
```

Let’s break this.

---

## 🔹 Column Types (D1 / SQLite Types)

D1 supports SQLite types:

- TEXT
    
- INTEGER
    
- REAL
    
- BLOB
    

That’s it. SQLite is flexible.

---

## 🔹 PRIMARY KEY

This uniquely identifies each row.

```sql
id TEXT PRIMARY KEY
```

Equivalent to:

```js
_id in Mongo
```

---

## 🔹 NOT NULL

Forces value to exist.

```sql
email TEXT NOT NULL
```

---

## 🔹 UNIQUE

Prevents duplicates.

```sql
email TEXT UNIQUE
```

---

## 🔹 DEFAULT

Auto value.

```sql
created_at TEXT DEFAULT CURRENT_TIMESTAMP
```

---

# 🧠 PART 3 — Relationships (VERY IMPORTANT)

In Mongo:  
You embed documents.

In SQL:  
You link using FOREIGN KEYS.

---

## Example: Wallet Searches Table

```sql
CREATE TABLE wallet_searches (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  wallet_address TEXT NOT NULL,
  searched_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

This means:

wallet_searches.user_id must exist in users.id.

The value stored in `wallet_searches.user_id`  
MUST exist inside `users.id`

Relational integrity.

---

# 🔥 PART 4 — Basic SQL Operations (CRUD)

## 1️⃣ INSERT

```sql
INSERT INTO users (id, email)
VALUES ('123', 'om@mail.com');
```

---

## 2️⃣ SELECT

```sql
SELECT * FROM users;
```

With condition:

```sql
SELECT * FROM users WHERE email = 'om@mail.com';
```

---

## 3️⃣ UPDATE

```sql
UPDATE users
SET email = 'new@mail.com'
WHERE id = '123';
```

---

## 4️⃣ DELETE

```sql
DELETE FROM users
WHERE id = '123';
```

---

# 🚀 PART 5 — Writing Models in D1 (Cloudflare Style)

Now we connect this to Workers.

---

## Project Structure (Production Style)

```
backend/
  migrations/
  src/
    models/
      user.model.ts
      wallet.model.ts
    controllers/
      user.controller.ts
    routes.ts
    index.ts
```

---

# 🧩 Writing Models (D1 Way)

There is no ORM.

You write query functions.

---

## user.model.ts

```ts
export async function createUser(db, id: string, email: string) {
  return await db
    .prepare(`
      INSERT INTO users (id, email)
      VALUES (?, ?)
    `)
    .bind(id, email)
    .run();
}
```

Why `?` ?

→ Prevents SQL injection.

---

## Get User by Email

```ts
export async function getUserByEmail(db, email: string) {
  return await db
    .prepare(`
      SELECT * FROM users WHERE email = ?
    `)
    .bind(email)
    .first();
}
```

`.first()` → returns one row  
`.all()` → returns array

---

# 🎮 PART 6 — Controllers

Controllers handle HTTP logic.

---

## user.controller.ts

```ts
import { createUser, getUserByEmail } from "../models/user.model";

export async function handleCreateUser(request, env) {
  const { id, email } = await request.json();

  const existing = await getUserByEmail(env.DB, email);
  if (existing) {
    return Response.json({ error: "User exists" }, { status: 400 });
  }

  await createUser(env.DB, id, email);

  return Response.json({ success: true });
}
```

---

# 🌐 PART 7 — Routes (Worker Entry)

No Express.

Manual routing:

```ts
import { handleCreateUser } from "./controllers/user.controller";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/users" && request.method === "POST") {
      return handleCreateUser(request, env);
    }

    return new Response("Not Found", { status: 404 });
  }
};
```

---

# 🧠 PART 8 — Advanced SQL You MUST Know

Now we level up.

---

## 🧩 INDEX (Performance Boost)

```sql
CREATE INDEX idx_user_email ON users(email);
```

Improves search speed.

---

## 🧩 JOIN (Superpower of SQL)

```sql
SELECT users.email, wallet_searches.wallet_address
FROM users
JOIN wallet_searches
ON users.id = wallet_searches.user_id;
```

You CANNOT do this efficiently in Mongo.

---

## 🧩 Transactions (Critical for SaaS)

```sql
BEGIN;

INSERT INTO users (...) VALUES (...);
INSERT INTO wallet_searches (...) VALUES (...);

COMMIT;
```

If something fails → rollback.

In D1:

```ts
await db.batch([
  db.prepare("INSERT ...").bind(...),
  db.prepare("INSERT ...").bind(...)
]);
```

---

# 🧠 Schema Design Rules (Senior Level)

1. Every table needs PRIMARY KEY
    
2. Add indexes for frequently searched columns
    
3. Use FOREIGN KEY for relationships
    
4. Use UNIQUE for login fields
    
5. Never store unnecessary duplicates
    

---

# 🧠 How This Differs From Mongo

Mongo model:

```js
new User({...})
```

SQL model:

```ts
db.prepare("INSERT ...")
```

SQL is:

- More explicit
    
- More structured
    
- More powerful for analytics
    
- Better for SaaS scale
    

---

# 🎯 Full Production Flow

```
Client → Worker Route
        → Controller
            → Model (SQL query)
                → D1
```

Clean architecture.

---


