import { Badge, Card, cn } from "@mds/ui";

import type { OperatingStatus } from "@/shared/types/domain";
import { getStatusBadge } from "@/shared/utils";

export interface FixedMenuBundleRow {
  id: string;
  /** "학관 명돈까스" */
  name: string;
  /** "중식 · 11:00–14:00". 모르면 숨긴다. */
  description?: string;
  status: OperatingStatus;
  price?: string;
  onSelect: () => void;
}

export interface FixedMenuBundleCardProps {
  rows: FixedMenuBundleRow[];
  /** 모든 코너가 종료면 강조를 낮춘다. */
  allClosed?: boolean;
}

/** "매일 같은 메뉴" 묶음 카드. 코너별 행 버튼(이름 · 상태 · 시간 · 가격). */
const FixedMenuBundleCard = ({
  rows,
  allClosed = false,
}: FixedMenuBundleCardProps) => {
  return (
    <Card
      as="section"
      elevation={allClosed ? 0 : 1}
      aria-label="매일 같은 메뉴"
      className={cn(
        "flex min-h-card-h w-full flex-col gap-4 border pb-4",
        allClosed ? "border-default bg-transparent" : "border-transparent",
      )}
    >
      <h3 className="text-label-m text-secondary">매일 같은 메뉴</h3>
      <ul className="flex flex-col">
        {rows.map((row) => {
          const ended = row.status?.kind === "closed";
          const statusBadge = getStatusBadge(row.status);
          return (
            <li
              key={row.id}
              className="border-t border-subtle first:border-t-0"
            >
              <button
                type="button"
                onClick={row.onSelect}
                className="flex w-full cursor-pointer flex-col gap-2 py-12 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus focus-visible:outline-solid"
              >
                <span className="flex items-center justify-between gap-8">
                  <span className="text-label-l text-primary">{row.name}</span>
                  {statusBadge && (
                    <Badge tone={statusBadge.tone} dot={statusBadge.dot}>
                      {statusBadge.label}
                    </Badge>
                  )}
                </span>
                <span className="flex items-center justify-between gap-8">
                  {row.description ? (
                    <span className="text-caption text-tertiary tabular-nums">
                      {row.description}
                    </span>
                  ) : (
                    <span />
                  )}
                  {row.price && (
                    <span
                      className={cn(
                        "text-label-m tabular-nums",
                        ended ? "text-secondary" : "text-brand",
                      )}
                    >
                      {row.price}
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );
};

export default FixedMenuBundleCard;
