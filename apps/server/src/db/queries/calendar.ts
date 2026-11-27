import { asc, between } from "drizzle-orm";

import { db } from "../client.js";
import { holidays } from "../schema.js";

export async function listHolidaysBetween(from: string, to: string) {
  const rows = await db
    .select()
    .from(holidays)
    .where(between(holidays.holidayDate, from, to))
    .orderBy(asc(holidays.holidayDate));
  return rows.map((holiday) => holiday.holidayDate);
}
