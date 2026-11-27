import {
  asList,
  asRecord,
  readNumber,
  readOptionalString,
  readString,
  readStringList,
} from "../parse";

export interface MenuDto {
  cornerId: number;
  date: string;
  tag: string | null;
  main: string;
  caption: string | null;
  sides: string[];
}

export interface WeekMenusDto {
  weekStart: string;
  holidays: string[];
  menus: MenuDto[];
}

export function parseWeekMenus(data: unknown): WeekMenusDto {
  const path = "weekMenus";
  const record = asRecord(data, path);
  return {
    weekStart: readString(record, "weekStart", path),
    holidays: readStringList(record, "holidays", path),
    menus: asList(record.menus, `${path}.menus`).map((value, index) => {
      const menuPath = `${path}.menus[${index}]`;
      const menu = asRecord(value, menuPath);
      return {
        cornerId: readNumber(menu, "cornerId", menuPath),
        date: readString(menu, "date", menuPath),
        tag: readOptionalString(menu, "tag", menuPath),
        main: readString(menu, "main", menuPath),
        caption: readOptionalString(menu, "caption", menuPath),
        sides: readStringList(menu, "sides", menuPath),
      };
    }),
  };
}
