import { Card, IconButton } from "@mds/ui";

import { ChevronLeftIcon, ChevronRightIcon } from "./icons";

export interface WeekNavProps {
  /** "11.02(월) – 11.06(금)" */
  rangeLabel: string;
  onPrev: () => void;
  onNext: () => void;
  prevLabel?: string;
  nextLabel?: string;
}

/** 주간 이동. 범위가 바뀌면 스크린리더가 새 범위를 읽는다(aria-live polite). */
const WeekNav = ({
  rangeLabel,
  onPrev,
  onNext,
  prevLabel = "이전 주",
  nextLabel = "다음 주",
}: WeekNavProps) => {
  return (
    <Card padding="sm" className="flex items-center justify-between gap-8 py-4">
      <IconButton
        type="button"
        variant="ghost"
        aria-label={prevLabel}
        onClick={onPrev}
      >
        <ChevronLeftIcon />
      </IconButton>
      <p aria-live="polite" className="text-label-l text-primary tabular-nums">
        {rangeLabel}
      </p>
      <IconButton
        type="button"
        variant="ghost"
        aria-label={nextLabel}
        onClick={onNext}
      >
        <ChevronRightIcon />
      </IconButton>
    </Card>
  );
};

export default WeekNav;
