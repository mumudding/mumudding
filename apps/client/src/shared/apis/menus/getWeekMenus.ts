import { queryOptions } from "@tanstack/react-query";

import { ENDPOINT } from "../constants/end-point";
import { MENU_QUERY_KEY } from "../constants/query-key";
import { apiFetch } from "../instance";
import { parseWeekMenus } from "./weekMenus";

export const MENU_OPTIONS = {
  WEEK: (weekStart: string) =>
    queryOptions({
      queryKey: MENU_QUERY_KEY.WEEK(weekStart),
      queryFn: async ({ signal }) =>
        parseWeekMenus(
          await apiFetch.get(ENDPOINT.MENUS, { params: { weekStart }, signal }),
        ),
      staleTime: 5 * 60 * 1000,
    }),
};
