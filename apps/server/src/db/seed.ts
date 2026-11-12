/**
 * 대학·식당·코너·고정 품목을 넣는다. 날짜별 메뉴는 관리자 API로 등록한다.
 *
 *   pnpm --filter @mumudding/server db:seed
 *
 * 여러 번 실행해도 된다. 식당은 code, 코너는 (식당, 이름, 끼니)로 찾아 값을 덮어쓰고
 * 고정 품목은 통째로 교체한다. 여기서 뺀 식당·코너를 DB에서 지우지는 않는다
 * (코너를 지우면 등록된 메뉴도 함께 지워지기 때문이다).
 */
import { and, eq } from "drizzle-orm";

import { db } from "./client.js";
import { cornerItems, corners, restaurants, universities } from "./schema.js";

type CornerSeed = Omit<
  typeof corners.$inferInsert,
  "restaurantId" | "createdAt" | "updatedAt"
> & {
  items?: Omit<typeof cornerItems.$inferInsert, "cornerId">[];
};

type RestaurantSeed = Omit<
  typeof restaurants.$inferInsert,
  "universityId" | "createdAt" | "updatedAt"
> & {
  corners: CornerSeed[];
};

const UNIVERSITY = { code: "mju-nature", name: "명지대학교 자연캠퍼스" };

const MYEONGJIN_HOURS = {
  startTime: "11:15",
  endTime: "14:15",
  fridayEndTime: "14:00",
};

const RESTAURANTS: RestaurantSeed[] = [
  {
    code: "hakgwan",
    name: "학관",
    sourceLabel: "명지대 홈페이지",
    corners: [
      {
        name: "천원의 아침밥",
        cardName: "학관 · 천원의 아침밥",
        mealType: "breakfast",
        menuType: "daily",
        startTime: "08:00",
        endTime: "09:00",
        priceText: "1,000원 (선착순 100명) · 이후 5,000원",
      },
      {
        name: "덮밥",
        cardName: "학관 · 덮밥",
        mealType: "lunch",
        menuType: "daily",
        startTime: "11:00",
        endTime: "14:15",
        fridayEndTime: "14:00",
        location: "학생회관 입구 좌측",
        priceText: "6,000원",
      },
      {
        name: "명돈까스",
        mealType: "lunch",
        menuType: "fixed",
        startTime: "11:00",
        endTime: "14:00",
        location: "학생회관 입구 좌측, 덮밥 배식대 옆 안쪽",
        items: [{ name: "명돈까스", price: 6500 }],
      },
    ],
  },
  {
    code: "myeongjin",
    name: "명진당",
    sourceLabel: "명지대 홈페이지",
    corners: [
      {
        name: "A라운지 · 국밥",
        mealType: "lunch",
        menuType: "fixed",
        toggleKey: "A",
        ...MYEONGJIN_HOURS,
        note: "모든 국밥에 소면 사리 포함",
        items: [
          { name: "순대국밥", caption: "찹순대, 머릿고기, 내장", price: 7000 },
          { name: "얼큰순대국밥", price: 7500 },
          { name: "돼지국밥", caption: "돼지머릿고기, 내장", price: 7000 },
          { name: "얼큰돼지국밥", price: 7500 },
        ],
      },
      {
        name: "B라운지 · 백반",
        cardName: "명진당 · B라운지",
        mealType: "lunch",
        menuType: "daily",
        toggleKey: "B",
        ...MYEONGJIN_HOURS,
        priceText: "6,500원",
      },
    ],
  },
  {
    code: "faculty",
    name: "교직원",
    location: "방목기념관",
    sourceLabel: "명지대 홈페이지",
    corners: [
      {
        name: "교직원 식당",
        cardName: "교직원 식당",
        mealType: "lunch",
        menuType: "daily",
        startTime: "11:30",
        endTime: "13:30",
      },
      {
        name: "교직원 식당",
        cardName: "교직원 식당",
        mealType: "dinner",
        menuType: "daily",
        startTime: "17:30",
        endTime: "18:30",
      },
    ],
  },
  {
    code: "dorm",
    name: "생활관",
    sourceLabel: "생활관 공지",
    corners: [
      {
        name: "생활관 식당",
        cardName: "생활관 식당",
        mealType: "lunch",
        menuType: "daily",
      },
      {
        name: "생활관 식당",
        cardName: "생활관 식당",
        mealType: "dinner",
        menuType: "daily",
      },
    ],
  },
];

function withNullDefaults({ items: _items, ...corner }: CornerSeed) {
  return {
    cardName: null,
    toggleKey: null,
    startTime: null,
    endTime: null,
    fridayEndTime: null,
    location: null,
    priceText: null,
    note: null,
    ...corner,
  };
}

try {
  await db.transaction(async (tx) => {
    await tx.insert(universities).values(UNIVERSITY).onConflictDoNothing();
    const [university] = await tx
      .select({ id: universities.id })
      .from(universities)
      .where(eq(universities.code, UNIVERSITY.code));
    if (!university) {
      throw new Error("university row not found after insert");
    }

    for (const { corners: cornerSeeds, ...restaurantSeed } of RESTAURANTS) {
      const restaurantValues = {
        location: null,
        sourceUrl: null,
        sourceLabel: null,
        ...restaurantSeed,
        universityId: university.id,
      };
      const [restaurant] = await tx
        .insert(restaurants)
        .values(restaurantValues)
        .onConflictDoUpdate({
          target: restaurants.code,
          set: { ...restaurantValues, updatedAt: new Date() },
        })
        .returning({ id: restaurants.id });
      if (!restaurant) {
        throw new Error(
          `restaurant upsert returned no row: ${restaurantSeed.code}`,
        );
      }

      for (const cornerSeed of cornerSeeds) {
        const cornerValues = withNullDefaults(cornerSeed);
        const [existing] = await tx
          .select({ id: corners.id })
          .from(corners)
          .where(
            and(
              eq(corners.restaurantId, restaurant.id),
              eq(corners.name, cornerSeed.name),
              eq(corners.mealType, cornerSeed.mealType),
            ),
          );

        let cornerId = existing?.id;
        if (cornerId === undefined) {
          const [created] = await tx
            .insert(corners)
            .values({ ...cornerValues, restaurantId: restaurant.id })
            .returning({ id: corners.id });
          if (!created) {
            throw new Error(
              `corner insert returned no row: ${cornerSeed.name}`,
            );
          }
          cornerId = created.id;
        } else {
          await tx
            .update(corners)
            .set({ ...cornerValues, updatedAt: new Date() })
            .where(eq(corners.id, cornerId));
        }

        await tx.delete(cornerItems).where(eq(cornerItems.cornerId, cornerId));
        const items = cornerSeed.items ?? [];
        if (items.length > 0) {
          const targetCornerId = cornerId;
          await tx
            .insert(cornerItems)
            .values(
              items.map((item) => ({ ...item, cornerId: targetCornerId })),
            );
        }
      }
    }
  });

  console.log("시드 완료: 대학 1곳, 식당 4곳과 코너·고정 품목");
} finally {
  await db.$client.end();
}
