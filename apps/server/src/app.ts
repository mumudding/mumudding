import cors from "cors";
import express from "express";

import { db } from "./db/client.js";
import { universities } from "./db/schema.js";

export const app = express();

app.use(express.json());

app.use(
  (
    error: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction,
  ) => {
    console.error(error);
    res.status(500).json({
      message: "Internal server error",
    });
  },
  cors({
    origin: ["http://localhost:5173"],
  }),
);

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/universities", async (_req, res, next) => {
  try {
    const result = await db.select().from(universities);

    res.json(result);
  } catch (error) {
    next(error);
  }
});
