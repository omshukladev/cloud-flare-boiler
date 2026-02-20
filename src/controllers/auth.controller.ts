import { createUser, getUserByEmail, getAllUsers } from "../models/user.model";

const signup = async (c: any) => {
  const { name, email, password } = await c.req.json();
  // Check if user already exists
  const existingUser = await getUserByEmail(c.env.DB, email);
  if (existingUser) {
    return c.json({ message: "User already exists" }, 400);
  }
  // Create new user
  const id = crypto.randomUUID();
  await createUser(c.env.DB, id, name, email, password);
  return c.json({ message: "User created successfully", userId: id }, 201);
};

const login = async (c: any) => {
  const { email, password } = await c.req.json();

  const user = await getUserByEmail(c.env.DB, email);

  if (!user || user.password !== password) {
    return c.json({ error: "Invalid credentials" }, 401);
  }

  return c.json({ message: "Login successful", user });
};

const getUsers = async (c: any) => {
  const users = await getAllUsers(c.env.DB);
  return c.json(users.results);
};

export { signup, login, getUsers };
