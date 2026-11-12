import type { OperatingHours, Weekday } from "@/shared/types/domain";

const FRIDAY: Weekday = 4;

/** 시·분 → 자정부터의 분. */
export function toMinutes(hours: number, minutes: number): number {
  return hours * 60 + minutes;
}

/** 분 → "8:00", "14:15" (시는 0을 채우지 않는다). */
export function formatTime(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = String(minutes % 60).padStart(2, "0");
  return `${h}:${m}`;
}

/** 그날의 종료 시각. 금요일 종료가 따로 있으면 그 값을 쓴다. */
export function getEndTime(hours: OperatingHours, weekday: Weekday): number {
  return weekday === FRIDAY && hours.fridayEnd !== undefined
    ? hours.fridayEnd
    : hours.end;
}

/** "11:00–14:15 (금 ~14:00)". 운영 시간을 모르면 null. */
export function formatHours(hours: OperatingHours | null): string | null {
  if (!hours) {
    return null;
  }
  const base = `${formatTime(hours.start)}–${formatTime(hours.end)}`;
  return hours.fridayEnd !== undefined
    ? `${base} (금 ~${formatTime(hours.fridayEnd)})`
    : base;
}
