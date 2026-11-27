import { Button, Card, Carousel, Skeleton } from "@mds/ui";
import { type ReactNode, useId } from "react";

import { PreviewCard } from "@/shared/components";
import type { CarouselEntry, Corner } from "@/shared/types/domain";
import { formatHours, MEAL_LABEL } from "@/shared/utils";

import type { DayKind } from "../../home-model";
import FixedMenuBundleCard from "../fixed-menu-bundle-card/fixed-menu-bundle-card";
import { SourceLinkButton } from "../weekly-menu-list/weekly-menu-list";

export interface TodayMenuSectionProps {
  entries: CarouselEntry[];
  dayKind: DayKind;
  allEnded: boolean;
  hasTomorrow: boolean;
  sourceHref?: string;
  onSelectCorner: (restaurantId: string, corner: Corner) => void;
  onShowTomorrow: () => void;
  onShowNextWeek: () => void;
}

const CARD_ITEM_CLASS = "w-39/50 md:w-card-w";

const TodayCarousel = ({
  label,
  children,
  busy = false,
}: {
  label: string;
  children: ReactNode;
  busy?: boolean;
}) => (
  <Carousel.Root layout="auto" itemWidth="auto" gap="var(--spacing-12)">
    <Carousel.Viewport
      aria-label={label}
      aria-busy={busy || undefined}
      className="scroll-px-16 px-16 pt-4 pb-8 md:scroll-px-24 md:px-24"
    >
      {children}
    </Carousel.Viewport>
  </Carousel.Root>
);

export const TodaySkeleton = () => (
  <div role="status" aria-label="오늘의 학식을 불러오는 중">
    <TodayCarousel label="오늘의 식당별 메뉴" busy>
      {[0, 1].map((key) => (
        <Carousel.Item key={key} className={CARD_ITEM_CLASS}>
          <Card className="flex min-h-card-h w-full flex-col gap-8">
            <Skeleton className="h-20 w-1/2" />
            <Skeleton className="h-16 w-2/3" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-16 w-1/3" />
            <Skeleton className="mt-auto h-20 w-1/4" />
          </Card>
        </Carousel.Item>
      ))}
    </TodayCarousel>
  </div>
);

export const TodayHeading = ({ id }: { id: string }) => (
  <h2 id={id} className="px-16 text-heading text-primary md:px-24">
    오늘의 학식
  </h2>
);

const DAY_OFF_COPY = {
  weekend: {
    title: "주말에는 운영하지 않아요",
    body: "모든 식당이 쉬어요. 다음 주 메뉴가 올라왔는지 확인해 보세요.",
    cta: "다음 주 월요일 메뉴 보기",
  },
  holiday: {
    title: "오늘은 공휴일이라 운영하지 않아요",
    body: "모든 식당이 쉬어요. 내일은 평소대로 운영해요.",
    cta: "내일 메뉴 보기",
  },
} as const;

const TodayMenuSection = ({
  entries,
  dayKind,
  allEnded,
  hasTomorrow,
  sourceHref,
  onSelectCorner,
  onShowTomorrow,
  onShowNextWeek,
}: TodayMenuSectionProps) => {
  const headingId = useId();

  if (dayKind !== "weekday") {
    const copy = DAY_OFF_COPY[dayKind];
    const canMove = dayKind === "weekend" || hasTomorrow;
    return (
      <section aria-labelledby={headingId} className="flex flex-col gap-8">
        <TodayHeading id={headingId} />
        <div className="px-16 pt-4 pb-8 md:px-24">
          <Card className="flex flex-col items-start gap-4">
            <p className="text-heading text-primary">{copy.title}</p>
            <p className="text-body-s text-secondary">{copy.body}</p>
            {canMove && (
              <Button
                type="button"
                variant="secondary"
                size="md"
                className="mt-8"
                onClick={
                  dayKind === "weekend" ? onShowNextWeek : onShowTomorrow
                }
              >
                {copy.cta}
              </Button>
            )}
          </Card>
        </div>
      </section>
    );
  }

  return (
    <section aria-labelledby={headingId} className="flex flex-col gap-8">
      <TodayHeading id={headingId} />
      {allEnded && (
        <div className="flex items-center justify-between gap-8 px-16 md:px-24">
          <span className="text-body-s text-secondary">
            오늘 운영이 끝났어요
          </span>
          {hasTomorrow && (
            <Button
              type="button"
              variant="link"
              size="md"
              onClick={onShowTomorrow}
            >
              내일 메뉴 보기 ›
            </Button>
          )}
        </div>
      )}
      <TodayCarousel label="오늘의 식당별 메뉴">
        {entries.map((entry) => {
          if (entry.type === "empty") {
            return (
              <Carousel.Item key="empty" className={CARD_ITEM_CLASS}>
                <Card className="flex min-h-card-h w-full flex-col items-start gap-4">
                  <span className="text-heading text-primary">
                    이번 주 식단이 아직 올라오지 않았어요
                  </span>
                  <span className="text-body-s text-secondary">
                    매일 바뀌는 메뉴는 원본에 올라오면 보여드려요. 고정 메뉴는
                    옆 카드에서 볼 수 있어요.
                  </span>
                  {sourceHref && (
                    <div className="mt-auto pt-8">
                      <SourceLinkButton href={sourceHref} />
                    </div>
                  )}
                </Card>
              </Carousel.Item>
            );
          }
          if (entry.type === "corner") {
            return (
              <Carousel.Item key={entry.corner.id} className={CARD_ITEM_CLASS}>
                <PreviewCard
                  title={entry.corner.cardName ?? entry.corner.name}
                  meal={entry.corner.meal}
                  hoursLabel={formatHours(entry.corner.hours)}
                  status={entry.status}
                  menu={entry.menu}
                  price={entry.corner.price}
                  onSelect={() =>
                    onSelectCorner(entry.restaurantId, entry.corner)
                  }
                />
              </Carousel.Item>
            );
          }
          return (
            <Carousel.Item key="fixed-bundle" className={CARD_ITEM_CLASS}>
              <FixedMenuBundleCard
                allClosed={entry.rows.every(
                  (row) => row.status?.kind === "closed",
                )}
                rows={entry.rows.map((row) => {
                  const hours = formatHours(row.corner.hours);
                  return {
                    id: row.corner.id,
                    name: row.corner.shortName ?? row.corner.name,
                    description: hours
                      ? `${MEAL_LABEL[row.corner.meal]} · ${hours}`
                      : MEAL_LABEL[row.corner.meal],
                    status: row.status,
                    price: row.corner.priceRange ?? row.corner.price,
                    onSelect: () =>
                      onSelectCorner(row.restaurantId, row.corner),
                  };
                })}
              />
            </Carousel.Item>
          );
        })}
      </TodayCarousel>
    </section>
  );
};

export default TodayMenuSection;
