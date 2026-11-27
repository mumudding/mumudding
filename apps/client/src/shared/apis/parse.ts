export class ResponseShapeError extends Error {
  constructor(path: string) {
    super(`응답 형식이 예상과 달라요: ${path}`);
    this.name = "ResponseShapeError";
  }
}

export type Json = Record<string, unknown>;

export function asRecord(value: unknown, path: string): Json {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    throw new ResponseShapeError(path);
  }
  return value as Json;
}

export function asList(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) {
    throw new ResponseShapeError(path);
  }
  return value;
}

export function readString(record: Json, key: string, path: string): string {
  const value = record[key];
  if (typeof value !== "string") {
    throw new ResponseShapeError(`${path}.${key}`);
  }
  return value;
}

export function readOptionalString(
  record: Json,
  key: string,
  path: string,
): string | null {
  const value = record[key];
  if (value === null || value === undefined) {
    return null;
  }
  if (typeof value !== "string") {
    throw new ResponseShapeError(`${path}.${key}`);
  }
  return value;
}

export function readNumber(record: Json, key: string, path: string): number {
  const value = record[key];
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new ResponseShapeError(`${path}.${key}`);
  }
  return value;
}

export function readOptionalNumber(
  record: Json,
  key: string,
  path: string,
): number | null {
  const value = record[key];
  if (value === null || value === undefined) {
    return null;
  }
  return readNumber(record, key, path);
}

export function readStringList(
  record: Json,
  key: string,
  path: string,
): string[] {
  return asList(record[key], `${path}.${key}`).map((item, index) => {
    if (typeof item !== "string") {
      throw new ResponseShapeError(`${path}.${key}[${index}]`);
    }
    return item;
  });
}

export function readOneOf<T extends string>(
  record: Json,
  key: string,
  values: readonly T[],
  path: string,
): T {
  const value = readString(record, key, path);
  const match = values.find((candidate) => candidate === value);
  if (match === undefined) {
    throw new ResponseShapeError(`${path}.${key}`);
  }
  return match;
}
