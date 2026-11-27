import type { CarouselEntry, OperatingStatus } from "@/shared/types/domain";

const UNKNOWN_START = Number.MAX_SAFE_INTEGER;

/** 상태별 순서: 운영 중 → 곧 시작 → (시간 미확인) → 묶음 → 종료 → 휴무. */
function statusOrder(status: OperatingStatus): number {
  if (!status) {
    return 2;
  }
  switch (status.kind) {
    case "open":
      return 0;
    case "upcoming":
      return 1;
    case "closed":
      return 3;
    case "holiday":
    case "weekend":
      return 9;
  }
}

function entryOrder(entry: CarouselEntry): number {
  switch (entry.type) {
    case "empty":
      return -1;
    case "corner":
      return statusOrder(entry.status);
    case "bundle":
      return 2.5;
  }
}

function entryStart(entry: CarouselEntry): number {
  return entry.type === "corner"
    ? (entry.corner.hours?.start ?? UNKNOWN_START)
    : 0;
}

/** 캐러셀 정렬: 상태 순서, 같은 상태 안에서는 시작 시각이 이른 순. 원본 배열은 바꾸지 않는다. */
export function sortCarouselItems(entries: readonly CarouselEntry[]) {
  return [...entries].sort(
    (a, b) => entryOrder(a) - entryOrder(b) || entryStart(a) - entryStart(b),
  );
}
