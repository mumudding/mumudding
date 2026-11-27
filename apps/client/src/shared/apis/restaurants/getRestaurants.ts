import { queryOptions } from "@tanstack/react-query";

import { ENDPOINT } from "../constants/end-point";
import { RESTAURANT_QUERY_KEY } from "../constants/query-key";
import { apiFetch } from "../instance";
import { parseRestaurantInfoList } from "./restaurantInfo";

export const RESTAURANT_OPTIONS = {
  LIST: () =>
    queryOptions({
      queryKey: RESTAURANT_QUERY_KEY.LIST(),
      queryFn: async ({ signal }) =>
        parseRestaurantInfoList(
          await apiFetch.get(ENDPOINT.RESTAURANTS, { signal }),
        ),
      staleTime: 60 * 60 * 1000,
    }),
};
