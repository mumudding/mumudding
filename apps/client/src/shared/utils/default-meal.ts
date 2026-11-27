import type { MealType, Restaurant, Weekday } from "@/shared/types/domain";

import type { DayContext } from "./operating-status";
import { getEndTime } from "./time";

/**
 * 식당 탭에 처음 보여줄 끼니.
 * 끼니가 하나이거나 주말·공휴일이면 첫 끼니. 아니면 순서대로 보며, 그 끼니의 마지막 종료 전이면 그 끼니.
 * 그 끼니에 운영 시간을 아는 코너가 없으면 첫 끼니로 둔다.
 */
export function getDefaultMeal(
  restaurant: Pick<Restaurant, "meals" | "corners">,
  now: number,
  weekday: Weekday,
  { holiday = false }: DayContext = {},
): MealType | undefined {
  const [first] = restaurant.meals;
  if (restaurant.meals.length <= 1 || weekday >= 5 || holiday) {
    return first;
  }
  for (const meal of restaurant.meals) {
    const ends = restaurant.corners.flatMap((corner) =>
      corner.meal === meal && corner.hours
        ? [getEndTime(corner.hours, weekday)]
        : [],
    );
    if (ends.length === 0) {
      return first;
    }
    if (now < Math.max(...ends)) {
      return meal;
    }
  }
  return first;
}
