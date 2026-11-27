import type { NextFunction, Request, Response } from "express";

import { InvalidOperationError, NotFoundError } from "../lib/domain-error.js";
import { HttpError } from "../lib/http-error.js";

const UNIQUE_VIOLATION = "23505";
const FOREIGN_KEY_VIOLATION = "23503";

function readProperty(value: unknown, key: string): unknown {
  if (typeof value !== "object" || value === null) {
    return undefined;
  }

  const property: unknown = Reflect.get(value, key);
  return property;
}

function pgErrorCode(error: unknown): unknown {
  return (
    readProperty(error, "code") ??
    readProperty(readProperty(error, "cause"), "code")
  );
}

const BODY_ERROR_MESSAGES: Record<string, string> = {
  "entity.parse.failed": "요청 본문이 올바른 JSON이 아닙니다.",
  "entity.too.large": "요청 본문이 너무 큽니다.",
};

function bodyParserClientError(
  error: unknown,
): { status: number; message: string } | undefined {
  const type = readProperty(error, "type");
  const status = readProperty(error, "status");
  if (
    typeof type !== "string" ||
    typeof status !== "number" ||
    status < 400 ||
    status >= 500
  ) {
    return undefined;
  }

  return {
    status,
    message: BODY_ERROR_MESSAGES[type] ?? "요청 본문을 읽을 수 없습니다.",
  };
}

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).json({ message: "요청한 경로를 찾을 수 없습니다." });
}

export function errorHandler(
  error: unknown,
  _req: Request,
  res: Response,
  next: NextFunction,
) {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof HttpError) {
    res.status(error.status).json({ message: error.message });
    return;
  }

  if (error instanceof NotFoundError) {
    res.status(404).json({ message: error.message });
    return;
  }

  if (error instanceof InvalidOperationError) {
    res.status(400).json({ message: error.message });
    return;
  }

  const bodyError = bodyParserClientError(error);
  if (bodyError) {
    res.status(bodyError.status).json({ message: bodyError.message });
    return;
  }

  const code = pgErrorCode(error);

  if (code === UNIQUE_VIOLATION) {
    res.status(409).json({ message: "이미 존재하는 값입니다." });
    return;
  }

  if (code === FOREIGN_KEY_VIOLATION) {
    res.status(409).json({
      message: "참조 대상이 없거나 다른 데이터가 참조하고 있습니다.",
    });
    return;
  }

  console.error(error);
  res.status(500).json({ message: "Internal server error" });
}
