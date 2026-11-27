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
  price?: string;
}

export interface Corner {
  id: string;
  name: string;
  cardName?: string;
  shortName?: string;
  listName?: string;
  toggleKey?: string;
  meal: MealType;
  daily: boolean;
  hours: OperatingHours | null;
  location?: string;
  price?: string;
  priceRange?: string;
  items?: FixedMenuItem[];
  note?: string;
  week?: (MenuOfDay | null)[];
}

export interface Restaurant {
  id: string;
  name: string;
  meals: MealType[];
  cornerToggle?: boolean;
  location?: string;
  sourceUrl?: string;
  weekStart: string;
  holidays: string[];
  corners: Corner[];
}

export type OperatingStatus =
  | { kind: "open"; endsAt: number }
  | { kind: "upcoming"; startsAt: number; soon: boolean }
  | { kind: "closed" }
  | { kind: "holiday" }
  | { kind: "weekend" }
  | null;

export type CarouselEntry =
  | {
      type: "corner";
      restaurantId: string;
      corner: Corner;
      menu: MenuOfDay;
      status: OperatingStatus;
    }
  | {
      type: "bundle";
      rows: { restaurantId: string; corner: Corner; status: OperatingStatus }[];
    }
  | { type: "empty" };
