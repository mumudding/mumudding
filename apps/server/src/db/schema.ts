import { sql } from "drizzle-orm";
import {
  check,
  date,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  time,
  timestamp,
  unique,
  varchar,
} from "drizzle-orm/pg-core";

const createdAt = timestamp("created_at", { withTimezone: true })
  .notNull()
  .defaultNow();

const updatedAt = timestamp("updated_at", { withTimezone: true })
  .notNull()
  .defaultNow()
  .$onUpdate(() => new Date());

export const mealType = pgEnum("meal_type", ["breakfast", "lunch", "dinner"]);

/** daily: 날짜마다 메뉴가 바뀜, fixed: 매일 같은 품목을 판매 */
export const menuType = pgEnum("menu_type", ["daily", "fixed"]);

export const universities = pgTable("universities", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),

  name: varchar("name", { length: 100 }).notNull(),

  code: varchar("code", { length: 50 }).notNull().unique(),
});

export const restaurants = pgTable(
  "restaurants",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    universityId: integer("university_id")
      .notNull()
      .references(() => universities.id, { onDelete: "restrict" }),
    /** URL에 쓰는 고정 식별자(예: hakgwan). 이름이 바뀌어도 유지한다. */
    code: varchar("code", { length: 50 }).notNull().unique(),
    name: varchar("name", { length: 50 }).notNull(),
    location: varchar("location", { length: 100 }),
    sourceUrl: varchar("source_url", { length: 500 }),
    sourceLabel: varchar("source_label", { length: 50 }),
    createdAt,
    updatedAt,
  },
  (table) => [
    unique("restaurants_university_id_name_unique").on(
      table.universityId,
      table.name,
    ),
  ],
);

export const corners = pgTable(
  "corners",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    restaurantId: integer("restaurant_id")
      .notNull()
      .references(() => restaurants.id, { onDelete: "restrict" }),
    name: varchar("name", { length: 50 }).notNull(),
    cardName: varchar("card_name", { length: 50 }),
    mealType: mealType("meal_type").notNull(),
    menuType: menuType("menu_type").notNull(),
    /**
     * 코너 토글 값(예: A, B). 식당의 모든 코너에 값이 있으면 그 식당은
     * 끼니 대신 이 값으로 화면을 나눈다(코너들이 서로 다른 공간).
     */
    toggleKey: varchar("toggle_key", { length: 20 }),
    startTime: time("start_time"),
    endTime: time("end_time"),
    fridayEndTime: time("friday_end_time"),
    location: varchar("location", { length: 100 }),
    priceText: varchar("price_text", { length: 100 }),
    note: varchar("note", { length: 200 }),
    createdAt,
    updatedAt,
  },
  (table) => [
    index("corners_restaurant_id_idx").on(table.restaurantId),
    check(
      "corners_hours_pair_check",
      sql`(${table.startTime} IS NULL) = (${table.endTime} IS NULL)`,
    ),
    check(
      "corners_hours_order_check",
      sql`${table.startTime} < ${table.endTime}`,
    ),
    check(
      "corners_friday_end_check",
      sql`${table.fridayEndTime} IS NULL OR (${table.startTime} IS NOT NULL AND ${table.fridayEndTime} > ${table.startTime})`,
    ),
  ],
);

export const cornerItems = pgTable(
  "corner_items",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    cornerId: integer("corner_id")
      .notNull()
      .references(() => corners.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 50 }).notNull(),
    caption: varchar("caption", { length: 100 }),
    /** 원 단위 */
    price: integer("price"),
  },
  (table) => [
    index("corner_items_corner_id_idx").on(table.cornerId),
    check("corner_items_price_check", sql`${table.price} >= 0`),
  ],
);

export const dailyMenus = pgTable(
  "daily_menus",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    cornerId: integer("corner_id")
      .notNull()
      .references(() => corners.id, { onDelete: "cascade" }),
    menuDate: date("menu_date", { mode: "string" }).notNull(),
    tag: varchar("tag", { length: 30 }),
    main: varchar("main", { length: 100 }).notNull(),
    caption: varchar("caption", { length: 100 }),
    sides: text("sides")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    createdAt,
    updatedAt,
  },
  (table) => [
    unique("daily_menus_corner_id_menu_date_unique").on(
      table.cornerId,
      table.menuDate,
    ),
    index("daily_menus_menu_date_idx").on(table.menuDate),
  ],
);

export const holidays = pgTable("holidays", {
  holidayDate: date("holiday_date", { mode: "string" }).primaryKey(),
});

export const feedbacks = pgTable(
  "feedbacks",
  {
    id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
    badOptions: text("bad_options")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    goodOptions: text("good_options")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    badEtc: varchar("bad_etc", { length: 300 }),
    goodEtc: varchar("good_etc", { length: 300 }),
    createdAt,
  },
  (table) => [
    check(
      "feedbacks_options_check",
      sql`cardinality(${table.badOptions}) + cardinality(${table.goodOptions}) >= 1`,
    ),
  ],
);
