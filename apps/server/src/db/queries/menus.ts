import { dailyMenus } from "../schema.js";

type DailyMenuRow = typeof dailyMenus.$inferSelect;

export function toMenuResponse(menu: DailyMenuRow) {
  return {
    cornerId: menu.cornerId,
    date: menu.menuDate,
    tag: menu.tag,
    main: menu.main,
    caption: menu.caption,
    sides: menu.sides,
  };
}
