import { useState } from "react";
import { useSearchParams } from "react-router-dom";

import { type SeoulClock, toSeoulClock } from "@/shared/utils";

const NOW_PARAM = "now";

function parseInstant(value: string | null): Date | null {
  if (!value) {
    return null;
  }
  const instant = new Date(value);
  return Number.isNaN(instant.getTime()) ? null : instant;
}

export function useServiceClock(): SeoulClock {
  const [searchParams] = useSearchParams();
  const [openedAt] = useState(() => new Date());
  const injected = import.meta.env.DEV
    ? parseInstant(searchParams.get(NOW_PARAM))
    : null;
  return toSeoulClock(injected ?? openedAt);
}
