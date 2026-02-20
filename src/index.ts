import { Hono } from "hono";



//Middlewares
import { cors } from "hono/cors";

const app = new Hono<{ Bindings: CloudflareBindings }>();

app.use(
  "*",
  cors({
    origin: "*", // allow all for now (dev)
    allowMethods: ["GET", "POST", "PUT", "DELETE"],
    allowHeaders: ["Content-Type"],
  })
);

import healthcheck from "./routes/healthcheck.route";
import authRoutes from "./routes/auth.route";

app.get("/message", (c) => {
  return c.text("Hello Hono!");
});

app.route('/api',healthcheck)
app.route("/api", authRoutes);
export default app;
