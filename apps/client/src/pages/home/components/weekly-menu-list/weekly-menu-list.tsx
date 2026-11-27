import { Button, Card, cn, EmptyState, Skeleton } from "@mds/ui";
import { type Ref, useId, useState } from "react";

import { CalendarIcon, ExternalIcon, MenuCard } from "@/shared/components";
import type { MenuOfDay, OperatingStatus } from "@/shared/types/domain";

export interface WeeklyDay {
  dateLabel: string;
  menu: MenuOfDay | null;
  isHoliday: boolean;
}

export interface WeeklyMenuListProps {
  days: WeeklyDay[];
  todayIndex: number;
  todayStatus: OperatingStatus;
  price?: string;
  shouldAnimateToday?: boolean;
  emptyTitle: string;
  sourceHref?: string;
  todayRef?: Ref<HTMLElement>;
  tomorrowRef?: Ref<HTMLElement>;
}

export const WeeklySkeleton = () => (
  <div
    role="status"
    aria-busy="true"
    aria-label="주간 메뉴를 불러오는 중"
    className="flex flex-col gap-12"
  >
    {[0, 1, 2].map((key) => (
      <Card key={key} className="flex flex-col gap-8">
        <Skeleton className="h-20 w-1/4" />
        <Skeleton className="h-24 w-1/2" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-20 w-2/3" />
      </Card>
    ))}
  </div>
);

export const SourceLinkButton = ({ href }: { href: string }) => (
  <Button asChild variant="secondary" size="md">
    <a href={href} target="_blank" rel="noreferrer">
      원본 식단 보기
      <ExternalIcon />
    </a>
  </Button>
);

const WeeklyMenuList = ({
  days,
  todayIndex,
  todayStatus,
  price,
  shouldAnimateToday = false,
  emptyTitle,
  sourceHref,
  todayRef,
  tomorrowRef,
}: WeeklyMenuListProps) => {
  const listId = useId();
  const [pastExpanded, setPastExpanded] = useState(false);

  const pastCount = todayIndex > 0 ? todayIndex : 0;
  const isEmpty = days.every((day) => day.menu === null && !day.isHoliday);

  if (isEmpty) {
    return (
      <Card>
        <EmptyState
          icon={<CalendarIcon />}
          title={emptyTitle}
          description="원본에 올라오면 여기에서 볼 수 있어요."
          action={
            sourceHref ? <SourceLinkButton href={sourceHref} /> : undefined
          }
        />
      </Card>
    );
  }

  const visibleDays = days
    .map((day, index) => ({ day, index }))
    .filter(({ index }) => pastExpanded || index >= pastCount);

  return (
    <div className="flex flex-col gap-12">
      {pastCount > 0 && (
        <Button
          type="button"
          variant="neutral"
          size="touch"
          fullWidth
          aria-expanded={pastExpanded}
          aria-controls={listId}
          onClick={() => setPastExpanded((value) => !value)}
        >
          {pastExpanded ? "지난 요일 접기" : `지난 요일 ${pastCount}개 보기`}
        </Button>
      )}
      <div id={listId} className="grid grid-cols-1 gap-12 md:grid-cols-2">
        {visibleDays.map(({ day, index }) => {
          const isToday = index === todayIndex;
          const ref = isToday
            ? todayRef
            : index === todayIndex + 1
              ? tomorrowRef
              : undefined;
          return (
            <div key={day.dateLabel} className={cn(isToday && "md:col-span-2")}>
              <MenuCard
                ref={ref}
                dateLabel={day.dateLabel}
                menu={day.menu}
                isHoliday={day.isHoliday}
                today={
                  isToday
                    ? {
                        status: todayStatus,
                        isHoliday: day.isHoliday,
                        price,
                        shouldAnimate: shouldAnimateToday,
                      }
                    : undefined
                }
              />
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default WeeklyMenuList;
