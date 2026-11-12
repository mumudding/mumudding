import { Badge, Card, cn } from "@mds/ui";

import type {
  MealType,
  MenuOfDay,
  OperatingStatus,
} from "@/shared/types/domain";
import { getStatusBadge, MEAL_LABEL } from "@/shared/utils";

import { MealIcon } from "./icons";

export interface PreviewCardProps {
  title: string;
  meal: MealType;
  hoursLabel: string | null;
  status: OperatingStatus;
  menu: Pick<MenuOfDay, "main" | "caption">;
  price?: string;
  isSample?: boolean;
  onSelect: () => void;
}

const PreviewCard = ({
  title,
  meal,
  hoursLabel,
  status,
  menu,
  price,
  isSample = false,
  onSelect,
}: PreviewCardProps) => {
  const ended = status?.kind === "closed";
  const statusBadge = getStatusBadge(status);

  return (
    <Card
      asChild
      elevation={ended ? 0 : 1}
      className={cn(
        "flex w-full cursor-pointer flex-col gap-4 border text-left",
        ended ? "border-default bg-transparent" : "border-transparent",
      )}
    >
      <button type="button" onClick={onSelect}>
        <span className="flex items-center justify-between gap-8">
          <span className="text-label-m text-secondary">{title}</span>
          <span className="flex items-center gap-4">
            {isSample && (
              <Badge variant="outline" tone="neutral">
                예시 데이터
              </Badge>
            )}
            {statusBadge && (
              <Badge tone={statusBadge.tone} dot={statusBadge.dot}>
                {statusBadge.label}
              </Badge>
            )}
          </span>
        </span>
        <span className="flex items-center gap-4 text-caption text-tertiary">
          <MealIcon meal={meal} className="size-16" />
          {MEAL_LABEL[meal]}
          {hoursLabel && <span className="tabular-nums">· {hoursLabel}</span>}
        </span>
        <span
          className={cn(
            "line-clamp-2 text-title-s",
            ended ? "text-secondary" : "text-primary",
          )}
        >
          {menu.main}
        </span>
        {menu.caption && (
          <span className="truncate text-caption text-tertiary">
            {menu.caption}
          </span>
        )}
        {price && (
          <span
            className={cn(
              "mt-auto pt-8 text-label-m tabular-nums",
              ended ? "text-secondary" : "text-brand",
            )}
          >
            {price}
          </span>
        )}
      </button>
    </Card>
  );
};

export default PreviewCard;
