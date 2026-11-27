import { useEffect } from "react";

import { markViewSeen, readSeenViews } from "./view-storage";

let seenViews: Set<string> | null = null;

const getSeenViews = () => {
  seenViews ??= readSeenViews();
  return seenViews;
};

export function useFirstVisit(viewKey: string | null): boolean {
  const isFirstVisit = viewKey !== null && !getSeenViews().has(viewKey);

  useEffect(() => {
    if (viewKey) {
      getSeenViews().add(viewKey);
      markViewSeen(viewKey);
    }
  }, [viewKey]);

  return isFirstVisit;
}
