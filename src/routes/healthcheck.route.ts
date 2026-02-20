import { Hono } from "hono";

import { healthcheck } from "../controllers/healthcheck.controller";

const  router = new Hono();

router.get("/healthcheck", healthcheck);

export default router;