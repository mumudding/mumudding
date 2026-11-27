import type {
  CarouselEntry,
  Corner,
  MealType,
  OperatingStatus,
  Restaurant,
} from "@/shared/types/domain";
import {
  getDefaultMeal,
  getOperatingStatus,
  type SeoulClock,
  sortCarouselItems,
} from "@/shared/utils";

export type DayKind = "weekday" | "weekend" | "holiday";

export interface HomeModel {
  dayKind: DayKind;
  todayIndex: number;
  carousel: CarouselEntry[];
  allEnded: boolean;
  hasTomorrow: boolean;
  statuses: Record<string, OperatingStatus>;
  defaultMeals: Record<string, MealType | undefined>;
}

const LAST_WEEKDAY_INDEX = 4;

export function getDayKind(
  restaurants: Restaurant[],
  clock: SeoulClock,
): DayKind {
  if (clock.weekday > LAST_WEEKDAY_INDEX) {
    return "weekend";
  }
  return restaurants.some((restaurant) =>
    restaurant.holidays.includes(clock.date),
  )
    ? "holiday"
    : "weekday";
}

const isWeekUnpublished = (restaurants: Restaurant[]) =>
  restaurants.every((restaurant) =>
    restaurant.corners.every(
      (corner) =>
        !corner.daily || !(corner.week?.some((menu) => menu !== null) ?? false),
    ),
  );

export function buildHomeModel(
  restaurants: Restaurant[],
  clock: SeoulClock,
): HomeModel {
  const dayKind = getDayKind(restaurants, clock);
  const day = { holiday: dayKind === "holiday" };
  const todayIndex = dayKind === "weekend" ? -1 : clock.weekday;

  const statuses: Record<string, OperatingStatus> = {};
  const defaultMeals: Record<string, MealType | undefined> = {};
  for (const restaurant of restaurants) {
    defaultMeals[restaurant.id] = getDefaultMeal(
      restaurant,
      clock.minutes,
      clock.weekday,
      day,
    );
    for (const corner of restaurant.corners) {
      statuses[corner.id] = getOperatingStatus(
        corner,
        clock.minutes,
        clock.weekday,
        day,
      );
    }
  }

  if (dayKind !== "weekday") {
    return {
      dayKind,
      todayIndex,
      carousel: [],
      allEnded: false,
      hasTomorrow: todayIndex >= 0 && todayIndex < LAST_WEEKDAY_INDEX,
      statuses,
      defaultMeals,
    };
  }

  const entries: CarouselEntry[] = [];
  const bundleRows: {
    restaurantId: string;
    corner: Corner;
    status: OperatingStatus;
  }[] = [];
  for (const restaurant of restaurants) {
    for (const corner of restaurant.corners) {
      const status = statuses[corner.id] ?? null;
      if (!corner.daily) {
        bundleRows.push({ restaurantId: restaurant.id, corner, status });
        continue;
      }
      const menu = corner.week?.[clock.weekday];
      if (menu) {
        entries.push({
          type: "corner",
          restaurantId: restaurant.id,
          corner,
          menu,
          status,
        });
      }
    }
  }
  if (bundleRows.length > 0) {
    entries.push({ type: "bundle", rows: bundleRows });
  }
  if (isWeekUnpublished(restaurants)) {
    entries.push({ type: "empty" });
  }

  const known = entries.flatMap((entry) =>
    entry.type === "corner" && entry.status ? [entry.status] : [],
  );

  return {
    dayKind,
    todayIndex,
    carousel: sortCarouselItems(entries),
    allEnded:
      known.length > 0 && known.every((status) => status.kind === "closed"),
    hasTomorrow: todayIndex < LAST_WEEKDAY_INDEX,
    statuses,
    defaultMeals,
  };
}

export function getDefaultCornerKey(
  restaurant: Restaurant,
  remembered: string | null,
): string | undefined {
  const keys = restaurant.corners.flatMap((corner) =>
    corner.toggleKey ? [corner.toggleKey] : [],
  );
  if (remembered && keys.includes(remembered)) {
    return remembered;
  }
  return keys[keys.length - 1];
}
