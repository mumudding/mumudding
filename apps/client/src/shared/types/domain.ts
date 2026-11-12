export type MealType = "breakfast" | "lunch" | "dinner";

/** 0 = 월 … 4 = 금, 5 = 토, 6 = 일 */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface OperatingHours {
  start: number;
  end: number;
  fridayEnd?: number;
}

export interface MenuOfDay {
  tag?: string;
  main: string;
  caption?: string;
  sides: string[];
}

export interface FixedMenuItem {
  name: string;
  caption?: string;
  price: string;
}

export type OperatingStatus =
  | { kind: "open"; endsAt: number }
  | { kind: "upcoming"; startsAt: number; soon: boolean }
  | { kind: "closed" }
  | { kind: "holiday" }
  | { kind: "weekend" }
  | null;
