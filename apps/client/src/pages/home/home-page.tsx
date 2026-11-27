import { IconButton, Skeleton } from "@mds/ui";
import { useSuspenseQueries } from "@tanstack/react-query";
import { Suspense, useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { PATH } from "@/routers/path";
import { MENU_OPTIONS } from "@/shared/apis/menus/getWeekMenus";
import { RESTAURANT_OPTIONS } from "@/shared/apis/restaurants/getRestaurants";
import { toRestaurants } from "@/shared/apis/toRestaurants";
import { ChatIcon } from "@/shared/components";
import Header from "@/shared/components/layouts/header";
import type { Corner } from "@/shared/types/domain";
import { formatHeaderDate, mondayOf, type SeoulClock } from "@/shared/utils";

import RestaurantTabsScreen, {
  type RestaurantView,
} from "./components/restaurant-tabs-screen/restaurant-tabs-screen";
import TodayMenuSection, {
  TodayHeading,
  TodaySkeleton,
} from "./components/today-menu-section/today-menu-section";
import { WeeklySkeleton } from "./components/weekly-menu-list/weekly-menu-list";
import { buildHomeModel, getDefaultCornerKey } from "./home-model";
import { getSourceUrl } from "./source-links";
import { useServiceClock } from "./use-service-clock";
import { readCornerKey, writeCornerKey } from "./view-storage";

type ScrollTarget = "today" | "tomorrow" | "list" | "info";

function scrollToElement(element: HTMLElement | null) {
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  element?.scrollIntoView({
    behavior: reduceMotion ? "auto" : "smooth",
    block: "start",
  });
}

const HomeSkeleton = () => {
  const headingId = useId();
  return (
    <div className="flex flex-col gap-16">
      <section aria-labelledby={headingId} className="flex flex-col gap-8">
        <TodayHeading id={headingId} />
        <TodaySkeleton />
      </section>
      <div className="flex flex-col gap-24 px-16 md:px-24">
        <Skeleton className="h-control-lg w-full" />
        <WeeklySkeleton />
      </div>
    </div>
  );
};

const HomeContent = ({ clock }: { clock: SeoulClock }) => {
  const [{ data: info }, { data: week }] = useSuspenseQueries({
    queries: [
      RESTAURANT_OPTIONS.LIST(),
      MENU_OPTIONS.WEEK(mondayOf(clock.date)),
    ],
  });
  const restaurants = toRestaurants(info, week);
  const model = buildHomeModel(restaurants, clock);

  const [selectedId, setSelectedId] = useState(restaurants[0]?.id ?? "");
  const [overrides, setOverrides] = useState<Record<string, RestaurantView>>(
    {},
  );
  const [weekOffset, setWeekOffset] = useState(0);
  const [storedCornerKeys] = useState(() =>
    Object.fromEntries(
      restaurants.map((restaurant) => [
        restaurant.id,
        readCornerKey(restaurant.id),
      ]),
    ),
  );
  const pendingScroll = useRef<ScrollTarget | null>(null);
  const targets = {
    today: useRef<HTMLElement>(null),
    tomorrow: useRef<HTMLElement>(null),
    list: useRef<HTMLElement>(null),
    info: useRef<HTMLElement>(null),
  };

  const views: Record<string, RestaurantView> = Object.fromEntries(
    restaurants.map((restaurant) => [
      restaurant.id,
      {
        meal: model.defaultMeals[restaurant.id],
        cornerKey: getDefaultCornerKey(
          restaurant,
          storedCornerKeys[restaurant.id] ?? null,
        ),
        ...overrides[restaurant.id],
      },
    ]),
  );

  useEffect(() => {
    const target = pendingScroll.current;
    if (!target) {
      return;
    }
    pendingScroll.current = null;
    scrollToElement(
      targets[target].current ??
        (target === "today" ? targets.info.current : null),
    );
  });

  const changeView = (restaurantId: string, view: RestaurantView) => {
    setOverrides((prev) => ({ ...prev, [restaurantId]: view }));
    if (view.cornerKey) {
      writeCornerKey(restaurantId, view.cornerKey);
    }
    setWeekOffset(0);
  };

  const selectRestaurant = (restaurantId: string) => {
    setSelectedId(restaurantId);
    setWeekOffset(0);
  };

  const scrollAfterRender = (target: ScrollTarget) => {
    pendingScroll.current = target;
  };

  const handleSelectCorner = (restaurantId: string, corner: Corner) => {
    const current = views[restaurantId] ?? {};
    changeView(
      restaurantId,
      corner.toggleKey
        ? { ...current, cornerKey: corner.toggleKey }
        : { ...current, meal: corner.meal },
    );
    setSelectedId(restaurantId);
    scrollAfterRender("today");
  };

  const selected = restaurants.find(
    (restaurant) => restaurant.id === selectedId,
  );

  return (
    <div className="flex flex-col gap-16">
      <TodayMenuSection
        entries={model.carousel}
        dayKind={model.dayKind}
        allEnded={model.allEnded}
        hasTomorrow={model.hasTomorrow}
        sourceHref={selected ? getSourceUrl(selected) : undefined}
        onSelectCorner={handleSelectCorner}
        onShowTomorrow={() => {
          if (weekOffset === 0) {
            scrollToElement(targets.tomorrow.current);
            return;
          }
          setWeekOffset(0);
          scrollAfterRender("tomorrow");
        }}
        onShowNextWeek={() => {
          if (weekOffset === 1) {
            scrollToElement(targets.list.current);
            return;
          }
          setWeekOffset(1);
          scrollAfterRender("list");
        }}
      />
      <RestaurantTabsScreen
        restaurants={restaurants}
        model={model}
        selectedId={selectedId}
        onSelectRestaurant={selectRestaurant}
        views={views}
        onChangeView={changeView}
        weekOffset={weekOffset}
        onWeekOffsetChange={setWeekOffset}
        todayRef={targets.today}
        tomorrowRef={targets.tomorrow}
        listRef={targets.list}
        infoRef={targets.info}
      />
    </div>
  );
};

const HomePage = () => {
  const clock = useServiceClock();

  return (
    <div className="pb-40">
      <Header
        title={formatHeaderDate(clock.date)}
        rightIcon={
          <IconButton asChild aria-label="건의하기">
            <Link to={PATH.FEED_BACK}>
              <ChatIcon />
            </Link>
          </IconButton>
        }
      />
      <Suspense fallback={<HomeSkeleton />}>
        <HomeContent clock={clock} />
      </Suspense>
    </div>
  );
};

export default HomePage;
