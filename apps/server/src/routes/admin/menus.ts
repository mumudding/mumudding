import { Router } from "express";

import { toMenuResponse } from "../../db/queries/menus.js";
import { addDays } from "../../lib/dates.js";
import { HttpError } from "../../lib/http-error.js";
import { MENU_TEXT_LIMITS } from "../../lib/menu-text.js";
import {
  asArray,
  asObject,
  dateValue,
  nullableString,
  positiveInt,
  requiredString,
  stringList,
  weekStartValue,
} from "../../lib/validate.js";
import {
  type CornerWeekInput,
  type DailyMenuInput,
  replaceRestaurantWeekMenus,
} from "../../services/weekly-menus.js";

const MAX_CORNERS = 20;
const DAYS_IN_WEEK = 7;

function parseWeekMenus(value: unknown, weekStart: string): DailyMenuInput[] {
  const weekEnd = addDays(weekStart, DAYS_IN_WEEK - 1);
  const seenDates = new Set<string>();

  return asArray(value, "menus", DAYS_IN_WEEK).map((entry) => {
    const menu = asObject(entry, "menus의 항목");
    const menuDate = dateValue(menu.date, "date");

    if (menuDate < weekStart || menuDate > weekEnd) {
      throw new HttpError(
        400,
        `date는 ${weekStart}~${weekEnd} 범위여야 합니다.`,
      );
    }
    if (seenDates.has(menuDate)) {
      throw new HttpError(400, `date가 중복되었습니다: ${menuDate}`);
    }
    seenDates.add(menuDate);

    return {
      menuDate,
      tag: nullableString(menu, "tag", MENU_TEXT_LIMITS.tag),
      main: requiredString(menu, "main", MENU_TEXT_LIMITS.main),
      caption: nullableString(menu, "caption", MENU_TEXT_LIMITS.caption),
      sides: stringList(menu.sides, "sides", {
        maxItems: MENU_TEXT_LIMITS.sides,
        maxLength: MENU_TEXT_LIMITS.side,
      }),
    };
  });
}

function parseCornerWeeks(
  value: unknown,
  weekStart: string,
): CornerWeekInput[] {
  const seenCorners = new Set<number>();

  return asArray(value, "corners", MAX_CORNERS).map((entry) => {
    const corner = asObject(entry, "corners의 항목");
    const cornerId = positiveInt(corner.cornerId, "cornerId");
    if (seenCorners.has(cornerId)) {
      throw new HttpError(400, `cornerId가 중복되었습니다: ${cornerId}`);
    }
    seenCorners.add(cornerId);

    return { cornerId, menus: parseWeekMenus(corner.menus, weekStart) };
  });
}

export const adminMenusRouter = Router();

adminMenusRouter.put("/:code/weeks/:weekStart/menus", async (req, res) => {
  const weekStart = weekStartValue(req.params.weekStart);
  const cornerWeeks = parseCornerWeeks(asObject(req.body).corners, weekStart);
  const result = await replaceRestaurantWeekMenus(
    req.params.code,
    weekStart,
    cornerWeeks,
  );

  res.json({
    restaurantCode: req.params.code,
    weekStart: result.weekStart,
    weekEnd: result.weekEnd,
    menus: result.menus.map(toMenuResponse),
  });
});
