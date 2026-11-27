import cors from "cors";
import express from "express";

import { env } from "./config/env.js";
import { db } from "./db/client.js";
import { universities } from "./db/schema.js";
import { errorHandler, notFoundHandler } from "./middleware/error-handler.js";
import { adminRouter } from "./routes/admin/index.js";
import { feedbacksRouter } from "./routes/client/feedbacks.js";
import { menusRouter } from "./routes/common/menus.js";
import { restaurantsRouter } from "./routes/common/restaurants.js";

export const app = express();

app.use(cors({ origin: env.CORS_ORIGINS }));
app.use(express.json());

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/universities", async (_req, res) => {
  res.json(await db.select().from(universities));
});

app.use("/api/restaurants", restaurantsRouter);
app.use("/api/menus", menusRouter);
app.use("/api/feedbacks", feedbacksRouter);
if (env.ADMIN_API_ENABLED) {
  app.use("/api/admin", adminRouter);
}

app.use(notFoundHandler);
app.use(errorHandler);
