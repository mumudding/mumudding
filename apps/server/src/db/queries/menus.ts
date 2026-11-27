import { asc, between } from "drizzle-orm";

import { db } from "../client.js";
import { dailyMenus } from "../schema.js";

type DailyMenuRow = typeof dailyMenus.$inferSelect;

export function toMenuResponse(menu: DailyMenuRow) {
  return {
    cornerId: menu.cornerId,
    date: menu.menuDate,
    tag: menu.tag,
    main: menu.main,
    caption: menu.caption,
    sides: menu.sides,
  };
}

export async function listMenusBetween(from: string, to: string) {
  const rows = await db
    .select()
    .from(dailyMenus)
    .where(between(dailyMenus.menuDate, from, to))
    .orderBy(asc(dailyMenus.cornerId), asc(dailyMenus.menuDate));
  return rows.map(toMenuResponse);
}
