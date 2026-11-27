import { cn, Tabs } from "@mds/ui";
import { useSuspenseQueries } from "@tanstack/react-query";
import { type Ref, Suspense, useId } from "react";

import { MENU_OPTIONS } from "@/shared/apis/menus/getWeekMenus";
import { RESTAURANT_OPTIONS } from "@/shared/apis/restaurants/getRestaurants";
import { toRestaurants } from "@/shared/apis/toRestaurants";
import { InfoCard, InfoIcon, WeekNav } from "@/shared/components";
import type {
  Corner,
  MealType,
  OperatingStatus,
  Restaurant,
} from "@/shared/types/domain";
import {
  addDays,
  formatDayLabel,
  formatHours,
  formatWeekRange,
  MEAL_LABEL,
} from "@/shared/utils";

import type { HomeModel } from "../../home-model";
import { getSourceUrl } from "../../source-links";
import { useFirstVisit } from "../../use-first-visit";
import { useStuck } from "../../use-stuck";
import WeeklyMenuList, {
  type WeeklyDay,
  WeeklySkeleton,
} from "../weekly-menu-list/weekly-menu-list";

export interface RestaurantView {
  meal?: MealType;
  cornerKey?: string;
}

export interface RestaurantTabsScreenProps {
  restaurants: Restaurant[];
  model: HomeModel;
  selectedId: string;
  onSelectRestaurant: (restaurantId: string) => void;
  views: Record<string, RestaurantView>;
  onChangeView: (restaurantId: string, view: RestaurantView) => void;
  weekOffset: number;
  onWeekOffsetChange: (offset: number) => void;
  todayRef: Ref<HTMLElement>;
  tomorrowRef: Ref<HTMLElement>;
  listRef: Ref<HTMLElement>;
  infoRef: Ref<HTMLElement>;
}

type PanelRefs = "todayRef" | "tomorrowRef" | "listRef" | "infoRef";

type PanelProps = Omit<
  RestaurantTabsScreenProps,
  | "restaurants"
  | "selectedId"
  | "onSelectRestaurant"
  | "views"
  | "onChangeView"
  | PanelRefs
> &
  Partial<Pick<RestaurantTabsScreenProps, PanelRefs>> & {
    restaurant: Restaurant;
    active: boolean;
    view: RestaurantView;
    onChangeView: (view: RestaurantView) => void;
  };

const WEEKDAY_COUNT = 5;

const emptyTitleFor = (weekOffset: number) =>
  weekOffset > 0
    ? "다음 주 식단이 아직 올라오지 않았어요"
    : weekOffset < 0
      ? "지난 주 식단 정보가 없어요"
      : "이번 주 식단이 아직 올라오지 않았어요";

function toDays(
  restaurant: Restaurant,
  corner: Corner | undefined,
): WeeklyDay[] {
  return Array.from({ length: WEEKDAY_COUNT }, (_, index) => ({
    dateLabel: formatDayLabel(restaurant.weekStart, index),
    menu: corner?.week?.[index] ?? null,
    isHoliday: restaurant.holidays.includes(
      addDays(restaurant.weekStart, index),
    ),
  }));
}

interface WeekBodyProps {
  restaurant: Restaurant;
  cornerId: string;
  todayIndex: number;
  todayStatus: OperatingStatus;
  shouldAnimateToday: boolean;
  emptyTitle: string;
  todayRef?: Ref<HTMLElement>;
  tomorrowRef?: Ref<HTMLElement>;
}

const WeekBody = ({ restaurant, cornerId, ...props }: WeekBodyProps) => {
  const corner = restaurant.corners.find(
    (candidate) => candidate.id === cornerId,
  );
  return (
    <WeeklyMenuList
      days={toDays(restaurant, corner)}
      price={corner?.price}
      sourceHref={getSourceUrl(restaurant)}
      {...props}
    />
  );
};

const FetchedWeekBody = ({
  code,
  weekStart,
  ...props
}: Omit<WeekBodyProps, "restaurant"> & { code: string; weekStart: string }) => {
  const [{ data: info }, { data: week }] = useSuspenseQueries({
    queries: [RESTAURANT_OPTIONS.LIST(), MENU_OPTIONS.WEEK(weekStart)],
  });
  const restaurant = toRestaurants(info, week).find(
    (candidate) => candidate.id === code,
  );
  if (!restaurant) {
    return null;
  }
  return <WeekBody restaurant={restaurant} {...props} />;
};

const RestaurantPanel = ({
  restaurant,
  active,
  model,
  view,
  onChangeView,
  weekOffset,
  onWeekOffsetChange,
  todayRef,
  tomorrowRef,
  listRef,
  infoRef,
}: PanelProps) => {
  const listHeadingId = useId();
  const infoHeadingId = useId();
  const toggle = restaurant.cornerToggle ?? false;
  const corners = toggle
    ? restaurant.corners.filter((corner) => corner.toggleKey === view.cornerKey)
    : restaurant.corners.filter((corner) => corner.meal === view.meal);
  const daily = corners.find((corner) => corner.daily);

  const viewKey =
    active && weekOffset === 0 && model.dayKind !== "weekend"
      ? `${restaurant.id}:${toggle ? view.cornerKey : view.meal}`
      : null;
  const shouldAnimateToday = useFirstVisit(viewKey);

  const segmentOptions = toggle
    ? restaurant.corners.flatMap((corner) =>
        corner.toggleKey
          ? [{ value: corner.toggleKey, label: corner.name }]
          : [],
      )
    : restaurant.meals.map((value) => ({ value, label: MEAL_LABEL[value] }));

  const hoursList = corners.map((corner) => formatHours(corner.hours));
  const sharedHours =
    corners.length > 1 &&
    hoursList[0] &&
    hoursList.every((h) => h === hoursList[0])
      ? hoursList[0]
      : undefined;

  const info = (
    <InfoCard
      ref={infoRef}
      headingId={infoHeadingId}
      sharedHoursLabel={sharedHours}
      sections={corners.map((corner) => ({
        id: corner.id,
        name: corner.name,
        isFixed: !corner.daily,
        status: model.statuses[corner.id] ?? null,
        location: corner.location ?? restaurant.location,
        hoursLabel: formatHours(corner.hours),
        price: corner.daily ? corner.price : corner.priceRange,
        items: corner.items,
        note: corner.note,
      }))}
    />
  );

  const monday = addDays(restaurant.weekStart, weekOffset * 7);
  const listTitle =
    corners.length > 1 || toggle
      ? `${daily?.listName ?? daily?.name ?? ""} 주간 메뉴`
      : `${view.meal ? MEAL_LABEL[view.meal] : ""} 주간 메뉴`;
  const bodyProps = {
    cornerId: daily?.id ?? "",
    todayIndex: weekOffset === 0 ? model.todayIndex : -1,
    todayStatus: daily ? (model.statuses[daily.id] ?? null) : null,
    shouldAnimateToday,
    emptyTitle: emptyTitleFor(weekOffset),
    todayRef,
    tomorrowRef,
  };

  return (
    <div className="flex flex-col gap-24 px-16 py-16 md:px-24">
      {segmentOptions.length > 1 && (
        <Tabs.Root
          variant="segmented"
          value={(toggle ? view.cornerKey : view.meal) ?? ""}
          onValueChange={(value) => {
            const meal = restaurant.meals.find(
              (candidate) => candidate === value,
            );
            onChangeView(
              toggle ? { ...view, cornerKey: value } : { ...view, meal },
            );
          }}
          className="md:max-w-sm"
        >
          <Tabs.List aria-label={toggle ? "코너" : "끼니"}>
            {segmentOptions.map((option) => (
              <Tabs.Trigger key={option.value} value={option.value}>
                {option.label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </Tabs.Root>
      )}

      {!daily && (
        <>
          {info}
          <div className="flex items-start gap-8 rounded-lg bg-status-info p-16 text-status-info">
            <InfoIcon className="size-20 shrink-0" />
            <div className="flex flex-col gap-2">
              <p className="text-label-m">매일 같은 메뉴예요</p>
              <p className="text-body-s">
                주를 바꿔도 메뉴는 그대로예요. 위 식당 정보에서 메뉴를
                확인하세요.
              </p>
            </div>
          </div>
        </>
      )}

      {daily && (
        <section
          ref={listRef}
          aria-labelledby={listHeadingId}
          className="flex scroll-mt-sticky-offset flex-col gap-12"
        >
          <h2 id={listHeadingId} className="text-heading text-primary">
            {listTitle}
          </h2>
          <WeekNav
            rangeLabel={formatWeekRange(monday)}
            onPrev={() => onWeekOffsetChange(weekOffset - 1)}
            onNext={() => onWeekOffsetChange(weekOffset + 1)}
          />
          <Suspense fallback={<WeeklySkeleton />}>
            {weekOffset === 0 ? (
              <WeekBody
                key={`${viewKey}`}
                restaurant={restaurant}
                {...bodyProps}
              />
            ) : (
              <FetchedWeekBody
                key={monday}
                code={restaurant.id}
                weekStart={monday}
                {...bodyProps}
              />
            )}
          </Suspense>
        </section>
      )}

      {daily && info}
    </div>
  );
};

const RestaurantTabsScreen = ({
  restaurants,
  selectedId,
  onSelectRestaurant,
  views,
  onChangeView,
  ...panelProps
}: RestaurantTabsScreenProps) => {
  const { sentinelRef, stuck } = useStuck<HTMLDivElement>();

  return (
    <Tabs.Root fill value={selectedId} onValueChange={onSelectRestaurant}>
      <div ref={sentinelRef} aria-hidden="true" />
      <Tabs.List
        aria-label="식당"
        className={cn(
          "sticky top-0 z-sticky bg-default transition-shadow duration-fast md:px-8",
          stuck && "shadow-elevation-1",
        )}
      >
        {restaurants.map((restaurant) => (
          <Tabs.Trigger
            key={restaurant.id}
            value={restaurant.id}
            className="md:flex-none md:px-16"
          >
            {restaurant.name}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {restaurants.map((restaurant) => (
        <Tabs.Content key={restaurant.id} value={restaurant.id}>
          <RestaurantPanel
            restaurant={restaurant}
            active={restaurant.id === selectedId}
            view={views[restaurant.id] ?? {}}
            onChangeView={(view) => onChangeView(restaurant.id, view)}
            {...panelProps}
            weekOffset={
              restaurant.id === selectedId ? panelProps.weekOffset : 0
            }
            todayRef={
              restaurant.id === selectedId ? panelProps.todayRef : undefined
            }
            tomorrowRef={
              restaurant.id === selectedId ? panelProps.tomorrowRef : undefined
            }
            listRef={
              restaurant.id === selectedId ? panelProps.listRef : undefined
            }
            infoRef={
              restaurant.id === selectedId ? panelProps.infoRef : undefined
            }
          />
        </Tabs.Content>
      ))}
    </Tabs.Root>
  );
};

export default RestaurantTabsScreen;
