import type { Corner, OperatingStatus, Weekday } from "@/shared/types/domain";

import { getEndTime } from "./time";

/** 시작 30분 전부터 "곧 시작". 이동 시간을 고려한 디자인 시스템 v0.2 가정값. */
export const SOON_THRESHOLD_MINUTES = 30;

export interface DayContext {
  /** 공휴일이면 true */
  holiday?: boolean;
}

/**
 * 코너의 운영 상태(디자인 시스템 v0.2 운영 상태 규칙).
 * - 토·일: 주말 휴무 / 공휴일: 휴무
 * - 운영 시간 미확인: null(추측하지 않고 숨김)
 * - 시작 전: 30분 이내면 곧 시작, 아니면 HH:MM 시작
 * - 시작 ≤ 지금 < 종료(금요일 종료 반영): 운영 중
 * - 그 이후: 종료
 */
export function getOperatingStatus(
  corner: Pick<Corner, "hours">,
  now: number,
  weekday: Weekday,
  { holiday = false }: DayContext = {},
): OperatingStatus {
  if (weekday >= 5) {
    return { kind: "weekend" };
  }
  if (holiday) {
    return { kind: "holiday" };
  }
  const { hours } = corner;
  if (!hours) {
    return null;
  }
  if (now < hours.start) {
    return {
      kind: "upcoming",
      startsAt: hours.start,
      soon: hours.start - now <= SOON_THRESHOLD_MINUTES,
    };
  }
  const end = getEndTime(hours, weekday);
  if (now < end) {
    return { kind: "open", endsAt: end };
  }
  return { kind: "closed" };
}
