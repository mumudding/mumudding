import type { Weekday } from "@/shared/types/domain";

export const SERVICE_TIME_ZONE = "Asia/Seoul";

export interface SeoulClock {
  date: string;
  weekday: Weekday;
  minutes: number;
}

const formatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: SERVICE_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

const toUtcDate = (date: string) => new Date(`${date}T00:00:00Z`);

export function weekdayOf(date: string): Weekday {
  return ((toUtcDate(date).getUTCDay() + 6) % 7) as Weekday;
}

export function toSeoulClock(instant: Date): SeoulClock {
  const parts = Object.fromEntries(
    formatter.formatToParts(instant).map((part) => [part.type, part.value]),
  );
  const date = `${parts.year}-${parts.month}-${parts.day}`;
  return {
    date,
    weekday: weekdayOf(date),
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

export function addDays(date: string, days: number): string {
  const next = toUtcDate(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
}

export function mondayOf(date: string): string {
  return addDays(date, -weekdayOf(date));
}
