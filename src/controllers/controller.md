# 🧠 What Is `c`?

In Hono:

```ts
(c) => {}
```

`c` = **Context**

It is similar to Express’s:

```js
(req, res)
```

But combined into ONE object.

---

# 🧠 Express vs Hono

|Express|Hono|
|---|---|
|`req.body`|`c.req.json()`|
|`req.params`|`c.req.param()`|
|`req.query`|`c.req.query()`|
|`res.json()`|`c.json()`|
|`process.env`|`c.env`|

So:

```ts
export const signup = async (c: any)
```

Means:

> This function handles a request, and `c` contains everything about it.

---

# 🔍 What Is Inside `c`?

`c` contains:

```ts
c.req     // Request object
c.env     // Environment bindings (DB, secrets)
c.json()  // Send JSON response
c.text()  // Send text response
c.status() // Set status
```

Think of `c` as:

```ts
{ request + response + env }
```

---

# 🧠 Now Let’s Break Your Signup Code

---

## 🔹 Step 1 — Read JSON Body

```ts
const { name, email, password } = await c.req.json();
```

Equivalent to Express:

```js
const { name, email, password } = req.body;
```

Here:

- `c.req` = request
    
- `.json()` = parse body
    

---

## 🔹 Step 2 — Check If User Exists

```ts
const existing = await getUserByEmail(c.env.DB, email);
```

This does:

1. Access database via `c.env.DB`
    
2. Call your model function
    
3. Check if email already exists
    

Remember:

```ts
c.env.DB
```

Is your D1 binding from `wrangler.jsonc`.

---

## 🔹 Step 3 — If Exists, Return Error

```ts
if (existing) {
  return c.json({ error: "User already exists" }, 400);
}
```

Equivalent to:

```js
res.status(400).json(...)
```

Hono version:

```ts
c.json(body, statusCode)
```

---

## 🔹 Step 4 — Insert New User

```ts
await createUser(c.env.DB, {
  id: uuidv4(),
  name,
  email,
  password,
});
```

Here:

- `uuidv4()` generates unique ID
    
- Data is passed to model
    
- Model runs SQL INSERT
    

So flow becomes:

```text
Controller → Model → D1
```

---

## 🔹 Step 5 — Send Success

```ts
return c.json({ message: "User created successfully" });
```

Sends JSON response to client.

---

# 🧠 Now Login Function

---

## Step 1 — Read Body

```ts
const { email, password } = await c.req.json();
```

---

## Step 2 — Find User

```ts
const user = await getUserByEmail(c.env.DB, email);
```

---

## Step 3 — Validate

```ts
if (!user || user.password !== password)
```

If:

- User not found
    
- OR password mismatch
    

Return 401.

---

## Step 4 — Success

```ts
return c.json({ message: "Login successful", user });
```

---

# 🧠 getUsers Function

```ts
const users = await getAllUsers(c.env.DB);
return c.json(users.results);
```

`getAllUsers()` returns:

```ts
{
  results: [...],
  success: true
}
```

So we send only:

```ts
users.results
```

---

# 🏗 Full Flow Visual

```text
Client sends request
        ↓
Route
        ↓
Controller (this code)
        ↓
Model (SQL query)
        ↓
D1 database
        ↓
Controller returns response
        ↓
Client receives JSON
```

---
