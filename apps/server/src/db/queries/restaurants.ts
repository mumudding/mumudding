import { asc, inArray } from "drizzle-orm";

import { db } from "../client.js";
import { cornerItems, corners, restaurants } from "../schema.js";

type CornerRow = typeof corners.$inferSelect;
type CornerItemRow = typeof cornerItems.$inferSelect;

function toHourMinute(value: string): string {
  return value.slice(0, 5);
}

function toCornerResponse(corner: CornerRow, items: CornerItemRow[]) {
  return {
    id: corner.id,
    name: corner.name,
    cardName: corner.cardName,
    mealType: corner.mealType,
    menuType: corner.menuType,
    toggleKey: corner.toggleKey,
    hours:
      corner.startTime && corner.endTime
        ? {
            start: toHourMinute(corner.startTime),
            end: toHourMinute(corner.endTime),
            fridayEnd: corner.fridayEndTime
              ? toHourMinute(corner.fridayEndTime)
              : null,
          }
        : null,
    location: corner.location,
    priceText: corner.priceText,
    note: corner.note,
    items: items.map((item) => ({
      name: item.name,
      caption: item.caption,
      price: item.price,
    })),
  };
}

export async function listRestaurantInfo() {
  const restaurantRows = await db
    .select()
    .from(restaurants)
    .orderBy(asc(restaurants.id));
  const restaurantIds = restaurantRows.map((restaurant) => restaurant.id);
  if (restaurantIds.length === 0) {
    return [];
  }

  const cornerRows = await db
    .select()
    .from(corners)
    .where(inArray(corners.restaurantId, restaurantIds))
    .orderBy(asc(corners.id));
  const itemRows =
    cornerRows.length === 0
      ? []
      : await db
          .select()
          .from(cornerItems)
          .where(
            inArray(
              cornerItems.cornerId,
              cornerRows.map((corner) => corner.id),
            ),
          )
          .orderBy(asc(cornerItems.id));

  return restaurantRows.map((restaurant) => ({
    code: restaurant.code,
    name: restaurant.name,
    location: restaurant.location,
    source: restaurant.sourceUrl
      ? { url: restaurant.sourceUrl, label: restaurant.sourceLabel }
      : null,
    corners: cornerRows
      .filter((corner) => corner.restaurantId === restaurant.id)
      .map((corner) =>
        toCornerResponse(
          corner,
          itemRows.filter((item) => item.cornerId === corner.id),
        ),
      ),
  }));
}
