import { Router } from "express";

import { listRestaurantInfo } from "../../db/queries/restaurants.js";

export const restaurantsRouter = Router();

restaurantsRouter.get("/", async (_req, res) => {
  res.json(await listRestaurantInfo());
});
