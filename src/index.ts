import { Hono } from "hono";

const app = new Hono<{ Bindings: CloudflareBindings }>();


import healthcheck from "./routes/healthcheck.route";
import authRoutes from "./routes/auth.route";

app.get("/message", (c) => {
  return c.text("Hello Hono!");
});

app.route('/api',healthcheck)
app.route("/api", authRoutes);
export default app;
