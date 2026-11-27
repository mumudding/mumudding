import { isMonday, isValidDate } from "./dates.js";
import { HttpError } from "./http-error.js";

export type Body = Record<string, unknown>;

function invalid(message: string): never {
  throw new HttpError(400, message);
}

export function asObject(value: unknown, label = "요청 본문"): Body {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    invalid(`${label}은(는) 객체여야 합니다.`);
  }

  return { ...value };
}

export function asArray(value: unknown, label: string, max: number): unknown[] {
  if (!Array.isArray(value)) {
    invalid(`${label}은(는) 배열이어야 합니다.`);
  }
  if (value.length > max) {
    invalid(`${label}은(는) 최대 ${max}개까지 보낼 수 있습니다.`);
  }

  return value;
}

export function requiredString(body: Body, key: string, max: number): string {
  const value = body[key];
  if (typeof value !== "string") {
    invalid(`${key}은(는) 문자열이어야 합니다.`);
  }

  const trimmed = value.trim();
  if (trimmed.length === 0) {
    invalid(`${key}을(를) 입력해 주세요.`);
  }
  if (trimmed.length > max) {
    invalid(`${key}은(는) ${max}자 이하여야 합니다.`);
  }

  return trimmed;
}

export function nullableString(
  body: Body,
  key: string,
  max: number,
): string | null {
  const value = body[key];
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value === "string" && value.trim().length === 0) {
    return null;
  }

  return requiredString(body, key, max);
}

export function idParam(value: unknown): number {
  if (typeof value !== "string" || !/^[1-9]\d{0,9}$/.test(value)) {
    invalid("id는 양의 정수여야 합니다.");
  }

  const id = Number(value);
  if (id > 2147483647) {
    invalid("id는 양의 정수여야 합니다.");
  }

  return id;
}

export function positiveInt(value: unknown, label: string): number {
  if (
    typeof value !== "number" ||
    !Number.isInteger(value) ||
    value < 1 ||
    value > 2147483647
  ) {
    invalid(`${label}은(는) 양의 정수여야 합니다.`);
  }

  return value;
}

export function stringList(
  value: unknown,
  label: string,
  { maxItems, maxLength }: { maxItems: number; maxLength: number },
): string[] {
  const items = asArray(value ?? [], label, maxItems).map((item) =>
    requiredString({ [label]: item }, label, maxLength),
  );
  if (new Set(items).size !== items.length) {
    invalid(`${label}에 같은 값이 여러 번 있습니다.`);
  }

  return items;
}

export function dateValue(value: unknown, label: string): string {
  if (typeof value !== "string" || !isValidDate(value)) {
    invalid(`${label}은(는) YYYY-MM-DD 형식의 실제 날짜여야 합니다.`);
  }

  return value;
}

export function weekStartValue(value: unknown): string {
  const weekStart = dateValue(value, "weekStart");
  if (!isMonday(weekStart)) {
    invalid("weekStart는 월요일이어야 합니다.");
  }

  return weekStart;
}
