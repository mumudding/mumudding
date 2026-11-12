import type { MealType } from "@/shared/types/domain";

/** 끼니 표시 이름. */
export const MEAL_LABEL: Record<MealType, string> = {
  breakfast: "조식",
  lunch: "중식",
  dinner: "석식",
};
