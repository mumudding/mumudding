const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function toUtcDate(value: string): Date {
  return new Date(`${value}T00:00:00Z`);
}

export function isValidDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) {
    return false;
  }

  const parsed = toUtcDate(value);

  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

export function isMonday(value: string): boolean {
  return toUtcDate(value).getUTCDay() === 1;
}

export function addDays(value: string, days: number): string {
  const parsed = toUtcDate(value);
  parsed.setUTCDate(parsed.getUTCDate() + days);

  return parsed.toISOString().slice(0, 10);
}

export function mondayOf(value: string): string {
  const daysSinceMonday = (toUtcDate(value).getUTCDay() + 6) % 7;

  return addDays(value, -daysSinceMonday);
}

export function todayInSeoul(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(
    now,
  );
}
