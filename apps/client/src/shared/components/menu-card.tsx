import { Badge, Card, cn } from "@mds/ui";
import type { Ref } from "react";

import type { MenuOfDay, OperatingStatus } from "@/shared/types/domain";
import { getStatusBadge } from "@/shared/utils";

/** 오늘 카드에만 있는 정보. */
export interface MenuCardToday {
  status?: OperatingStatus;
  isHoliday?: boolean;
  price?: string;
  shouldAnimate?: boolean;
}

export interface MenuCardProps {
  dateLabel: string;
  menu: MenuOfDay | null;
  isSample?: boolean;
  today?: MenuCardToday;
  ref?: Ref<HTMLElement>;
}

const MenuCard = ({
  dateLabel,
  menu,
  isSample = false,
  today,
  ref,
}: MenuCardProps) => {
  const isToday = today !== undefined;
  const isHoliday = today?.isHoliday ?? false;
  const showMenu = !!menu && !isHoliday;
  const todayBadge = getStatusBadge(today?.status ?? null, { today: true });

  return (
    <Card
      ref={ref}
      as="article"
      aria-label={isToday ? `${dateLabel}, 오늘` : dateLabel}
      className={cn(
        "flex scroll-mt-40 flex-col gap-8 border border-transparent",
        isToday &&
          "border-highlight bg-highlight transition duration-slow ease-enter motion-reduce:transition-none",
        today?.shouldAnimate &&
          "starting:scale-98 starting:border-transparent starting:bg-elevated",
      )}
    >
      <div className="flex flex-wrap items-center gap-8">
        <span
          className={cn(
            "text-label-m tabular-nums",
            isToday ? "text-brand" : "text-secondary",
          )}
        >
          {dateLabel}
        </span>
        {isToday && (
          <Badge variant="solid" tone="highlight">
            오늘
          </Badge>
        )}
        {isToday && isHoliday && <Badge tone="danger">휴무</Badge>}
        {isToday && !isHoliday && todayBadge && (
          <Badge tone={todayBadge.tone} dot={todayBadge.dot}>
            {todayBadge.label}
          </Badge>
        )}
        {showMenu && menu.tag && <Badge tone="info">{menu.tag}</Badge>}
        {showMenu && isSample && (
          <Badge variant="outline" tone="neutral">
            예시 데이터
          </Badge>
        )}
      </div>

      {showMenu && (
        <div className="flex items-end justify-between gap-12">
          <div className="flex min-w-0 flex-col gap-4">
            <p
              className={cn(
                "text-primary",
                isToday ? "text-title-s" : "text-label-l",
              )}
            >
              {menu.main}
            </p>
            {menu.caption && (
              <p className="text-caption text-tertiary">{menu.caption}</p>
            )}
            {menu.sides.length > 0 && (
              <p
                className={cn(
                  "text-body-s text-secondary",
                  !isToday && "line-clamp-2",
                )}
              >
                {menu.sides.join(" · ")}
              </p>
            )}
          </div>
          {today?.price && (
            <span className="shrink-0 text-label-l text-brand tabular-nums">
              {today.price}
            </span>
          )}
        </div>
      )}
    </Card>
  );
};

export default MenuCard;
