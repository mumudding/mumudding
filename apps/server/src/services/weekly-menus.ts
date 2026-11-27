import { and, asc, between, eq, inArray } from "drizzle-orm";

import { db } from "../db/client.js";
import { corners, dailyMenus, restaurants } from "../db/schema.js";
import { addDays } from "../lib/dates.js";
import { InvalidOperationError, NotFoundError } from "../lib/domain-error.js";
import { findMenuTextOverflow, normalizeMenuText } from "../lib/menu-text.js";

export interface DailyMenuInput {
  menuDate: string;
  tag: string | null;
  main: string;
  caption: string | null;
  sides: string[];
}

export interface CornerWeekInput {
  cornerId: number;
  menus: DailyMenuInput[];
}

export async function replaceRestaurantWeekMenus(
  restaurantCode: string,
  weekStart: string,
  cornerWeeks: CornerWeekInput[],
) {
  const weekEnd = addDays(weekStart, 6);

  return db.transaction(async (tx) => {
    const [restaurant] = await tx
      .select({ id: restaurants.id })
      .from(restaurants)
      .where(eq(restaurants.code, restaurantCode));
    if (!restaurant) {
      throw new NotFoundError("식당을 찾을 수 없습니다.");
    }

    const restaurantCorners = await tx
      .select({ id: corners.id, menuType: corners.menuType })
      .from(corners)
      .where(eq(corners.restaurantId, restaurant.id))
      .orderBy(asc(corners.id))
      .for("update");

    for (const { cornerId } of cornerWeeks) {
      const corner = restaurantCorners.find((row) => row.id === cornerId);
      if (!corner) {
        throw new InvalidOperationError(
          `코너 ${cornerId}은(는) 이 식당의 코너가 아닙니다.`,
        );
      }
      if (corner.menuType !== "daily") {
        throw new InvalidOperationError(
          `코너 ${cornerId}은(는) 고정 코너라 날짜별 메뉴를 등록할 수 없습니다.`,
        );
      }
    }

    const dailyCornerIds = restaurantCorners
      .filter((corner) => corner.menuType === "daily")
      .map((corner) => corner.id);
    if (dailyCornerIds.length > 0) {
      await tx
        .delete(dailyMenus)
        .where(
          and(
            inArray(dailyMenus.cornerId, dailyCornerIds),
            between(dailyMenus.menuDate, weekStart, weekEnd),
          ),
        );
    }

    const values = cornerWeeks.flatMap(({ cornerId, menus }) =>
      menus.map((menu) => {
        const normalized = normalizeMenuText(menu);
        const overflow = findMenuTextOverflow(normalized);
        if (overflow) {
          throw new InvalidOperationError(
            `코너 ${cornerId}, ${menu.menuDate}: ${overflow}`,
          );
        }
        return { ...normalized, cornerId };
      }),
    );
    const saved =
      values.length === 0
        ? []
        : await tx.insert(dailyMenus).values(values).returning();

    return {
      weekStart,
      weekEnd,
      menus: saved.sort(
        (a, b) =>
          a.cornerId - b.cornerId || a.menuDate.localeCompare(b.menuDate),
      ),
    };
  });
}
