import type { OperatingStatus } from "@/shared/types/domain";

import { formatTime } from "./time";

export interface StatusBadge {
  tone: "success" | "info" | "danger" | "neutral";
  label: string;
  /** 운영 중에만 점을 붙인다. */
  dot: boolean;
}

/**
 * 운영 상태 → 뱃지 표시값(디자인 시스템 v0.2 운영 상태 규칙).
 * 운영 중 success+점, 곧 시작/HH:MM 시작 info, 종료 neutral, 휴무 danger, 주말 휴무 neutral.
 * today는 오늘 카드 전용 문구("운영 중 · 14:15까지"). 운영 시간을 모르면(null) null을 돌려준다.
 *
 * 사용처: <Badge tone={b.tone} dot={b.dot}>{b.label}</Badge>
 */
export function getStatusBadge(
  status: OperatingStatus,
  { today = false }: { today?: boolean } = {},
): StatusBadge | null {
  if (!status) {
    return null;
  }
  switch (status.kind) {
    case "open":
      return {
        tone: "success",
        dot: true,
        label: today ? `운영 중 · ${formatTime(status.endsAt)}까지` : "운영 중",
      };
    case "upcoming":
      return {
        tone: "info",
        dot: false,
        label: status.soon ? "곧 시작" : `${formatTime(status.startsAt)} 시작`,
      };
    case "closed":
      return { tone: "neutral", dot: false, label: "종료" };
    case "holiday":
      return { tone: "danger", dot: false, label: "휴무" };
    case "weekend":
      return { tone: "neutral", dot: false, label: "주말 휴무" };
  }
}
