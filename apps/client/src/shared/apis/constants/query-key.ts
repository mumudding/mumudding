export const RESTAURANT_QUERY_KEY = {
  ALL: ["restaurant"],
  LIST: () => [...RESTAURANT_QUERY_KEY.ALL, "list"],
} as const;

export const MENU_QUERY_KEY = {
  ALL: ["menu"],
  WEEK: (weekStart: string) => [...MENU_QUERY_KEY.ALL, "week", weekStart],
} as const;
