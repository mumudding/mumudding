import {
  asList,
  asRecord,
  type Json,
  readNumber,
  readOneOf,
  readOptionalNumber,
  readOptionalString,
  readString,
} from "../parse";

export const MEAL_TYPES = ["breakfast", "lunch", "dinner"] as const;
const MENU_TYPES = ["daily", "fixed"] as const;

export interface CornerDto {
  id: number;
  name: string;
  cardName: string | null;
  mealType: (typeof MEAL_TYPES)[number];
  menuType: (typeof MENU_TYPES)[number];
  toggleKey: string | null;
  hours: { start: string; end: string; fridayEnd: string | null } | null;
  location: string | null;
  priceText: string | null;
  note: string | null;
  items: { name: string; caption: string | null; price: number | null }[];
}

export interface RestaurantInfoDto {
  code: string;
  name: string;
  location: string | null;
  source: { url: string; label: string | null } | null;
  corners: CornerDto[];
}

function parseHours(value: unknown, path: string): CornerDto["hours"] {
  if (value === null || value === undefined) {
    return null;
  }
  const record = asRecord(value, path);
  return {
    start: readString(record, "start", path),
    end: readString(record, "end", path),
    fridayEnd: readOptionalString(record, "fridayEnd", path),
  };
}

function parseCorner(value: unknown, path: string): CornerDto {
  const record: Json = asRecord(value, path);
  return {
    id: readNumber(record, "id", path),
    name: readString(record, "name", path),
    cardName: readOptionalString(record, "cardName", path),
    mealType: readOneOf(record, "mealType", MEAL_TYPES, path),
    menuType: readOneOf(record, "menuType", MENU_TYPES, path),
    toggleKey: readOptionalString(record, "toggleKey", path),
    hours: parseHours(record.hours, `${path}.hours`),
    location: readOptionalString(record, "location", path),
    priceText: readOptionalString(record, "priceText", path),
    note: readOptionalString(record, "note", path),
    items: asList(record.items, `${path}.items`).map((item, index) => {
      const itemPath = `${path}.items[${index}]`;
      const itemRecord = asRecord(item, itemPath);
      return {
        name: readString(itemRecord, "name", itemPath),
        caption: readOptionalString(itemRecord, "caption", itemPath),
        price: readOptionalNumber(itemRecord, "price", itemPath),
      };
    }),
  };
}

export function parseRestaurantInfoList(data: unknown): RestaurantInfoDto[] {
  return asList(data, "restaurants").map((item, index) => {
    const path = `restaurants[${index}]`;
    const record = asRecord(item, path);
    const source =
      record.source === null || record.source === undefined
        ? null
        : asRecord(record.source, `${path}.source`);
    return {
      code: readString(record, "code", path),
      name: readString(record, "name", path),
      location: readOptionalString(record, "location", path),
      source: source
        ? {
            url: readString(source, "url", `${path}.source`),
            label: readOptionalString(source, "label", `${path}.source`),
          }
        : null,
      corners: asList(record.corners, `${path}.corners`).map((corner, i) =>
        parseCorner(corner, `${path}.corners[${i}]`),
      ),
    };
  });
}
