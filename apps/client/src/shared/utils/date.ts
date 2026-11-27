import { addDays, weekdayOf } from "./clock";

const WEEKDAY_LABELS = ["월", "화", "수", "목", "금", "토", "일"] as const;

function formatMonthDay(date: string): string {
  return `${date.slice(5, 7)}.${date.slice(8, 10)}`;
}

export function formatWeekRange(monday: string): string {
  return `${formatMonthDay(monday)}(월) – ${formatMonthDay(addDays(monday, 4))}(금)`;
}

export function formatDayLabel(monday: string, weekdayIndex: number): string {
  const label = WEEKDAY_LABELS[weekdayIndex] ?? "";
  return `${formatMonthDay(addDays(monday, weekdayIndex))} (${label})`;
}

export function formatHeaderDate(date: string): string {
  const month = Number(date.slice(5, 7));
  const day = Number(date.slice(8, 10));
  return `${month}월 ${day}일 (${WEEKDAY_LABELS[weekdayOf(date)]})`;
}
