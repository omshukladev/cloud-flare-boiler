import { Hono } from "hono";
import { signup, login, getUsers } from "../controllers/auth.controller";

const auth = new Hono();

auth.post("/signup", signup);
auth.post("/login", login);
auth.get("/users", getUsers);

export default auth;