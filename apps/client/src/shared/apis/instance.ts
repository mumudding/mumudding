const API_PREFIX = "/api";

type QueryValue = string | number | boolean | null | undefined;

interface RequestOptions {
  params?: Record<string, QueryValue>;
  signal?: AbortSignal;
}

export class ApiError extends Error {
  readonly status: number;
  readonly data: unknown;

  constructor(status: number, data: unknown, message?: string) {
    super(message ?? `API 요청이 실패했어요 (${status})`);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

function buildUrl(path: string, params?: RequestOptions["params"]) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== null) {
      search.set(key, String(value));
    }
  }
  const query = search.toString();
  return `${API_PREFIX}${path}${query ? `?${query}` : ""}`;
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) {
    return null;
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

async function request(
  method: string,
  path: string,
  body: unknown,
  { params, signal }: RequestOptions = {},
): Promise<unknown> {
  const response = await fetch(buildUrl(path, params), {
    method,
    signal,
    headers:
      body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await readBody(response);
  if (!response.ok) {
    const message =
      typeof data === "object" &&
      data !== null &&
      "message" in data &&
      typeof data.message === "string"
        ? data.message
        : undefined;
    throw new ApiError(response.status, data, message);
  }
  return data;
}

export const apiFetch = {
  get: (path: string, options?: RequestOptions) =>
    request("GET", path, undefined, options),
  post: (path: string, body: unknown, options?: RequestOptions) =>
    request("POST", path, body, options),
};
