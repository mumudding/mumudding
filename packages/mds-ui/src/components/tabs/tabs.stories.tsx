import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import Tabs from "./tabs";

const meta = {
  title: "Design System/Tabs",
  component: Tabs.Root,
  parameters: {
    docs: {
      description: {
        component:
          "키보드: ←/→(양 끝 순환), Home/End. 포커스와 동시에 선택(자동 활성화), roving tabindex.",
      },
    },
  },
} satisfies Meta<typeof Tabs.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

const short = ["홈", "알림", "설정", "정보"];
const long = [
  "전체",
  "진행 중인 항목",
  "완료된 항목",
  "보관함",
  "공유받은 항목",
  "휴지통",
];

const Panels = ({ items }: { items: string[] }) => (
  <>
    {items.map((item) => (
      <Tabs.Content key={item} value={item} className="p-16 text-body-m">
        {item} 내용
      </Tabs.Content>
    ))}
  </>
);

export const UnderlineFill: Story = {
  name: "Underline · fill",
  render: () => (
    <div className="w-full max-w-sm">
      <Tabs.Root defaultValue={short[0]} fill>
        <Tabs.List aria-label="섹션">
          {short.map((item) => (
            <Tabs.Trigger key={item} value={item}>
              {item}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <Panels items={short} />
      </Tabs.Root>
    </div>
  ),
};

/** 넘치면 가로 스크롤, 스크롤 가능한 쪽에만 끝 페이드. 선택 탭은 화면 안으로 스크롤된다. */
export const UnderlineOverflow: Story = {
  name: "Underline · 넘침",
  render: () => (
    <div className="w-full max-w-xs border border-subtle">
      <Tabs.Root defaultValue={long[4]}>
        <Tabs.List aria-label="목록">
          {long.map((item) => (
            <Tabs.Trigger key={item} value={item}>
              {item}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        <Panels items={long} />
      </Tabs.Root>
    </div>
  ),
};

export const Segmented: Story = {
  render: function Render() {
    const [value, setValue] = useState("두 번째");
    const items = ["첫 번째", "두 번째", "세 번째"];
    return (
      <div className="flex w-full max-w-sm flex-col gap-16">
        <Tabs.Root variant="segmented" value={value} onValueChange={setValue}>
          <Tabs.List aria-label="보기">
            {items.map((item) => (
              <Tabs.Trigger key={item} value={item}>
                {item}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          <Panels items={items} />
        </Tabs.Root>
        <p className="text-caption text-tertiary">제어 값: {value}</p>
      </div>
    );
  },
};

export const SegmentedDisabled: Story = {
  name: "Segmented · 비활성 칸 + 보조 문구",
  render: () => {
    const items = ["오전", "오후", "저녁"];
    return (
      <div className="w-full max-w-sm">
        <Tabs.Root variant="segmented" defaultValue="오후">
          <Tabs.List aria-label="시간대">
            {items.map((item) => (
              <Tabs.Trigger
                key={item}
                value={item}
                disabled={item === "오전"}
                description={item === "오전" ? "없음" : undefined}
              >
                {item}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          <Panels items={items} />
        </Tabs.Root>
      </div>
    );
  },
};

export const SegmentedInPanels: Story = {
  name: "Segmented · 탭 패널 안",
  render: () => {
    const places = ["학관", "명진당", "교직원"];
    const meals = ["조식", "중식", "석식"];
    return (
      <div className="w-full max-w-sm">
        <Tabs.Root defaultValue={places[0]} fill>
          <Tabs.List aria-label="식당">
            {places.map((place) => (
              <Tabs.Trigger key={place} value={place}>
                {place}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          {places.map((place) => (
            <Tabs.Content key={place} value={place} className="p-16">
              <Tabs.Root variant="segmented" defaultValue={meals[1]}>
                <Tabs.List aria-label={`${place} 끼니`}>
                  {meals.map((meal) => (
                    <Tabs.Trigger key={meal} value={meal}>
                      {meal}
                    </Tabs.Trigger>
                  ))}
                </Tabs.List>
              </Tabs.Root>
            </Tabs.Content>
          ))}
        </Tabs.Root>
      </div>
    );
  },
};
