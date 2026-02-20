> Frontend → Pages  
> Backend → Workers  
> Database → D1 (SQL)  
> Storage → R2


```
## 🖥 Frontend
- Vite + React
- Deploy to **Cloudflare Pages**
## ⚙ Backend
- Cloudflare Workers
- Hono framework
## 🗄 Database
- Cloudflare D1 (SQLite)
## 📦 Storage
- Cloudflare R2
```
# 🗄️ 1️⃣ What is Cloudflare D1?

D1 is:

- Serverless SQL database
    
- Built on **SQLite**
    
- Globally distributed (eventual replication)
    
- Designed to work inside Workers
    

So instead of:

```js
mongoose.model("User", schema)
```

You’ll now use:

```sql
CREATE TABLE users (...);
```

This is proper SQL thinking.

---

## 🧠 Mental Model Shift

Mongo:

```
Collection → Documents → JSON
```

D1:

```
Database → Tables → Rows → Columns
```

You must now think relationally.

---

# 🧱 Example: Users + Wallet Searches (EtherScope Style)

Let’s design real tables.

---

## 🧍 Users Table

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
```

---

## 🔎 Wallet Searches Table

```sql
CREATE TABLE wallet_searches (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  wallet_address TEXT NOT NULL,
  searched_at TEXT DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

This is relational design.

---

# 🚀 How Migrations Work in D1

In Mongo:

- Schema exists in JS
    

In D1:

- Schema exists in SQL migration files
    

---

## Folder Structure

```
backend/
  migrations/
    0001_create_users.sql
    0002_create_wallet_searches.sql
  src/
    index.ts
```

---

## Example Migration File

### `0001_create_users.sql`

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
```

---

## Run Migration

```bash
wrangler d1 migrations apply ether-db
```

Boom. Tables created.

---

# 🧩 How Models Work in Workers (Important)

There is NO Mongoose.

There is NO Prisma (unless using edge adapter).

Instead you write query functions.

---

## Example: user.model.ts

```ts
export async function createUser(db, id, email) {
  return await db
    .prepare("INSERT INTO users (id, email) VALUES (?, ?)")
    .bind(id, email)
    .run();
}
```

See the difference?

- `prepare()` → safe SQL
    
- `bind()` → prevents SQL injection
    
- `run()` → executes
    

---

## Fetch User

```ts
export async function getUserByEmail(db, email) {
  return await db
    .prepare("SELECT * FROM users WHERE email = ?")
    .bind(email)
    .first();
}
```

---

# 🧠 What is `db`?

In Cloudflare Worker:

```ts
export default {
  async fetch(request, env) {
    const db = env.DB;
  }
}
```

`env.DB` is your D1 binding defined in:

## `wrangler.toml`

```toml
[[d1_databases]]
binding = "DB"
database_name = "ether-db"
database_id = "xxxx-xxxx-xxxx"
```

Now your worker has DB access.

---

# 🎮 Controllers in Workers

No Express.

Instead:

```ts
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/users" && request.method === "POST") {
      return handleCreateUser(request, env);
    }

    return new Response("Not found", { status: 404 });
  }
}
```

---

## Example Controller

```ts
async function handleCreateUser(request, env) {
  const { id, email } = await request.json();

  await createUser(env.DB, id, email);

  return Response.json({ success: true });
}
```

So architecture becomes:

```
Route → Controller → Query Function (Model) → D1
```

Still clean MVC style.

---

# 📦 What is R2?

R2 = Object storage.

Equivalent to:

- AWS S3
    
- Google Cloud Storage
    

Use cases:

- Store user profile images
    
- Store PDFs
    
- Store compressed images (your SaaS idea 👀)
    

---

## R2 Example Upload

```ts
await env.BUCKET.put("user-123/profile.png", fileBuffer);
```

Fetch:

```ts
const object = await env.BUCKET.get("user-123/profile.png");
```

Defined in `wrangler.toml`:

```toml
[[r2_buckets]]
binding = "BUCKET"
bucket_name = "ether-files"
```

---

# 🔥 Full Architecture Now Looks Like

```
Cloudflare Pages (React/Vite)
          ↓
Cloudflare Worker (API)
          ↓
D1 (SQL Database)
          ↓
R2 (File Storage)
```

---
