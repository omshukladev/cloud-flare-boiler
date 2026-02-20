We’re building:

> 🔥 Simple Cloudflare-native CRUD app  
> Features:
> 
> - Signup
>     
> - Login
>     
> - Home page shows all users  
>     Stack:
>     
> - Cloudflare Workers
>     
> - Hono
>     
> - D1 (SQL)
>     
> - Cloudflare Pages (frontend later)
>     

We’ll do backend first.

| Command        | What It Does                                  |
| -------------- | --------------------------------------------- |
| `wrangler dev` | Directly runs Wrangler                        |
| `npm run dev`  | Runs whatever is inside `package.json` script |

---

# 🚀 PHASE 1 — Setup Project From Scratch

## 1️⃣ Install Wrangler CLI

```bash
npm install -g wrangler
```

Login:

```bash
wrangler login
```

Browser opens → authenticate.

---

# 2️⃣ Create New Worker Project

```bash
npm create cloudflare@latest
```

Choose:
select : ○ Framework Starter

- Project name: `cf-auth-app`
    
- Framework: `Hono`
    
- TypeScript: Yes

- Git version control : yes  
    
- Deploy now? → No (we deploy later)
    

Go inside:

```bash
cd cf-auth-app
```

```sh
npm run dev
```

You should see something like:

⛅️ wrangler 3.x.x  
Running on http://localhost:8787

---

# 📦 Install Dependencies

We’ll keep it minimal.

```bash
npm install uuid 
```

>We must manually provide the ID. in mongodb its auto `_id` not here 

(Or npm if you use npm) 



---

# 🗄 PHASE 2 — Setup D1 Database

## Create D1 database

```bash
wrangler d1 create auth-db
```

It will give:

- database_id
    

Copy that.

```sh
✅ Successfully created DB 'cf-auth-app-db' in region APAC
Created your new D1 database.

To access your new D1 Database in your Worker, add the following snippet to your configuration file:
{
  "d1_databases": [
    {
      "binding": "cf_auth_app_db",
      "database_name": "cf-auth-app-db",
      "database_id": "7c5ce373-beb8-417b-a8b"
    }
  ]
}
✔ Would you like Wrangler to add it on your behalf? … yes
✔ What binding name would you like to use? … DB
✔ For local dev, do you want to connect to the remote resource instead of a local resource? … no
```



---

## Update `wrangler.jsonc` if not updated 

Add:

```toml
[[d1_databases]]
binding = "DB"
database_name = "auth-db"
database_id = "PUT_YOUR_ID_HERE"
```

Now inside worker:

```ts
env.DB
```

is available.

```sh
wrangler dev
```


---

# 🧱 PHASE 3 — Create Database Schema (Migration)

Create folder:

```bash
mkdir migrations
```

Create file:

```
migrations/0001_create_users.sql
```

⚠️ Important naming rule:

- Must start with number
    
- `.sql` extension required


---

## Put this inside:

```sql
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password TEXT NOT NULL,
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
);
```

---

## Apply migration locally

```bash
wrangler d1 migrations apply auth-db --local
```

Then apply to production:

```bash
wrangler d1 migrations apply auth-db --remote
```

Now DB is ready.

---

# 🧠 PHASE 4 — Build Backend Structure

Inside `src/`:

```
src/
  index.ts
  routes/
    auth.route.ts
  controllers/
    auth.controller.ts
  models/
    user.model.ts
  middleware/
```

---

# 🧩 PHASE 5 — Write Model

## src/models/user.model.ts

```ts
export async function createUser(db: any, user: any) {
  return await db
    .prepare(`
      INSERT INTO users (id, name, email, password)
      VALUES (?, ?, ?, ?)
    `)
    .bind(user.id, user.name, user.email, user.password)
    .run();
}

export async function getUserByEmail(db: any, email: string) {
  return await db
    .prepare(`SELECT * FROM users WHERE email = ?`)
    .bind(email)
    .first();
}

export async function getAllUsers(db: any) {
  return await db.prepare(`SELECT id, name, email FROM users`).all();
}
```

Simple SQL model layer.

---

# 🎮 PHASE 6 — Controllers

## src/controllers/auth.controller.ts

```ts
import {
  createUser,
  getUserByEmail,
  getAllUsers,
} from "../models/user.model";

export const signup = async (c: any) => {
  const { name, email, password } = await c.req.json();

  const existing = await getUserByEmail(c.env.DB, email);
  if (existing) {
    return c.json({ error: "User already exists" }, 400);
  }
const id = crypto.randomUUID();

  await createUser(c.env.DB, id, name, email, password);

  return c.json({ message: "User created successfully" });
};

export const login = async (c: any) => {
  const { email, password } = await c.req.json();

  const user = await getUserByEmail(c.env.DB, email);

  if (!user || user.password !== password) {
    return c.json({ error: "Invalid credentials" }, 401);
  }

  return c.json({ message: "Login successful", user });
};

export const getUsers = async (c: any) => {
  const users = await getAllUsers(c.env.DB);
  return c.json(users.results);
};
```

⚠️ For production:  
We’d hash password.  
But for learning, plain text is fine.

---

# 🛣 PHASE 7 — Routes

## src/routes/auth.route.ts

```ts
import { Hono } from "hono";
import { signup, login, getUsers } from "../controllers/auth.controller";

const auth = new Hono();

auth.post("/signup", signup);
auth.post("/login", login);
auth.get("/users", getUsers);

export default auth;
```

---

# 🔥 Mount Routes

## src/index.ts

```ts
import { Hono } from "hono";
import authRoutes from "./routes/auth.route";

const app = new Hono();

app.route("/api", authRoutes);

app.get("/", (c) => c.text("Auth API running 🚀"));

export default app;
```

---

# 🧪 PHASE 8 — Run Locally

```bash
wrangler dev
```

Test:

Signup:

```
POST http://localhost:8787/api/signup
```

Login:

```
POST http://localhost:8787/api/login
```

Get users:

```
GET http://localhost:8787/api/users
```

---

# 🚀 PHASE 9 — Deploy

```bash
wrangler deploy
```

You’ll get:

```
https://cf-auth-app.yourname.workers.dev
```

Done.

Backend deployed globally for free.

> it take 1 to 5 min 

> below example


---

