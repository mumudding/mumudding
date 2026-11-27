import type {
  Corner,
  FixedMenuItem,
  MenuOfDay,
  OperatingHours,
  Restaurant,
} from "@/shared/types/domain";
import { addDays } from "@/shared/utils";

import type { MenuDto, WeekMenusDto } from "./menus/weekMenus";
import { ResponseShapeError } from "./parse";
import {
  type CornerDto,
  MEAL_TYPES,
  type RestaurantInfoDto,
} from "./restaurants/restaurantInfo";

const WEEKDAY_COUNT = 5;

function toMinutes(value: string, path: string): number {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  if (!match) {
    throw new ResponseShapeError(path);
  }
  return Number(match[1]) * 60 + Number(match[2]);
}

function toHours(
  hours: CornerDto["hours"],
  path: string,
): OperatingHours | null {
  if (!hours) {
    return null;
  }
  return {
    start: toMinutes(hours.start, `${path}.start`),
    end: toMinutes(hours.end, `${path}.end`),
    ...(hours.fridayEnd
      ? { fridayEnd: toMinutes(hours.fridayEnd, `${path}.fridayEnd`) }
      : {}),
  };
}

const wonFormatter = new Intl.NumberFormat("ko-KR");

export const formatWon = (price: number) => `${wonFormatter.format(price)}원`;

function toPriceRange(items: CornerDto["items"]): string | undefined {
  const prices = items.flatMap((item) =>
    item.price === null ? [] : [item.price],
  );
  if (prices.length === 0) {
    return undefined;
  }
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max
    ? formatWon(min)
    : `${wonFormatter.format(min)}–${formatWon(max)}`;
}

function toWeek(menus: MenuDto[], weekStart: string): (MenuOfDay | null)[] {
  return Array.from({ length: WEEKDAY_COUNT }, (_, index) => {
    const date = addDays(weekStart, index);
    const menu = menus.find((candidate) => candidate.date === date);
    return menu
      ? {
          ...(menu.tag ? { tag: menu.tag } : {}),
          main: menu.main,
          ...(menu.caption ? { caption: menu.caption } : {}),
          sides: menu.sides,
        }
      : null;
  });
}

function toCorner(
  corner: CornerDto,
  restaurantName: string,
  week: WeekMenusDto,
  path: string,
): Corner {
  const daily = corner.menuType === "daily";
  const items: FixedMenuItem[] = corner.items.map((item) => ({
    name: item.name,
    ...(item.caption ? { caption: item.caption } : {}),
    ...(item.price === null ? {} : { price: formatWon(item.price) }),
  }));
  const priceRange = daily ? undefined : toPriceRange(corner.items);
  const menus = week.menus.filter((menu) => menu.cornerId === corner.id);
  return {
    id: String(corner.id),
    name: corner.name,
    ...(corner.cardName ? { cardName: corner.cardName } : {}),
    shortName: `${restaurantName} ${corner.name}`,
    listName: corner.name.split(" · ")[0] ?? corner.name,
    ...(corner.toggleKey ? { toggleKey: corner.toggleKey } : {}),
    meal: corner.mealType,
    daily,
    hours: toHours(corner.hours, `${path}.hours`),
    ...(corner.location ? { location: corner.location } : {}),
    ...(corner.priceText ? { price: corner.priceText } : {}),
    ...(priceRange ? { priceRange } : {}),
    ...(items.length > 0 ? { items } : {}),
    ...(corner.note ? { note: corner.note } : {}),
    ...(daily ? { week: toWeek(menus, week.weekStart) } : {}),
  };
}

export function toRestaurants(
  restaurants: RestaurantInfoDto[],
  week: WeekMenusDto,
): Restaurant[] {
  return restaurants.map((restaurant, index) => {
    const corners = restaurant.corners.map((corner, cornerIndex) =>
      toCorner(
        corner,
        restaurant.name,
        week,
        `restaurants[${index}].corners[${cornerIndex}]`,
      ),
    );
    const cornerToggle =
      corners.length > 0 && corners.every((corner) => corner.toggleKey);
    return {
      id: restaurant.code,
      name: restaurant.name,
      meals: MEAL_TYPES.filter((meal) =>
        corners.some((corner) => corner.meal === meal),
      ),
      ...(cornerToggle ? { cornerToggle: true } : {}),
      ...(restaurant.location ? { location: restaurant.location } : {}),
      ...(restaurant.source ? { sourceUrl: restaurant.source.url } : {}),
      weekStart: week.weekStart,
      holidays: week.holidays,
      corners: cornerToggle
        ? corners
        : MEAL_TYPES.flatMap((meal) =>
            corners.filter((corner) => corner.meal === meal),
          ),
    };
  });
}
