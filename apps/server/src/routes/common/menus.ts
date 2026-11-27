import { Router } from "express";

import { listHolidaysBetween } from "../../db/queries/calendar.js";
import { listMenusBetween } from "../../db/queries/menus.js";
import { addDays, mondayOf, todayInSeoul } from "../../lib/dates.js";
import { weekStartValue } from "../../lib/validate.js";

export const menusRouter = Router();

menusRouter.get("/", async (req, res) => {
  const weekStart =
    req.query.weekStart === undefined
      ? mondayOf(todayInSeoul())
      : weekStartValue(req.query.weekStart);
  const weekEnd = addDays(weekStart, 6);
  const [menus, holidays] = await Promise.all([
    listMenusBetween(weekStart, weekEnd),
    listHolidaysBetween(weekStart, weekEnd),
  ]);

  res.json({ weekStart, weekEnd, holidays, menus });
});
