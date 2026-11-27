const SEEN_VIEWS_KEY = "mumudding:seen-views";
const CORNER_KEY_PREFIX = "mumudding:corner:";

function readStorage(storage: () => Storage, key: string): string | null {
  try {
    return storage().getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(storage: () => Storage, key: string, value: string) {
  try {
    storage().setItem(key, value);
  } catch {
    return;
  }
}

const session = () => window.sessionStorage;
const local = () => window.localStorage;

export function readSeenViews(): Set<string> {
  const raw = readStorage(session, SEEN_VIEWS_KEY);
  if (!raw) {
    return new Set();
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return new Set(
      Array.isArray(parsed)
        ? parsed.filter((item): item is string => typeof item === "string")
        : [],
    );
  } catch {
    return new Set();
  }
}

export function markViewSeen(viewKey: string) {
  const seen = readSeenViews();
  if (seen.has(viewKey)) {
    return;
  }
  seen.add(viewKey);
  writeStorage(session, SEEN_VIEWS_KEY, JSON.stringify([...seen]));
}

export function readCornerKey(restaurantId: string): string | null {
  return readStorage(local, CORNER_KEY_PREFIX + restaurantId);
}

export function writeCornerKey(restaurantId: string, cornerKey: string) {
  writeStorage(local, CORNER_KEY_PREFIX + restaurantId, cornerKey);
}
