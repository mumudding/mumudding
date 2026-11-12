import type { Meta, StoryObj } from "@storybook/react-vite";

import Card from "../card/card";
import Carousel from "./carousel";
import type { CarouselLayout } from "./use-carousel";

const meta = {
  title: "Design System/Carousel (headless)",
  component: Carousel.Root,
  parameters: {
    docs: {
      description: {
        component:
          "동작·접근성만 제공한다(ul/li, scroll-snap, 포커스된 아이템 노출). 모양은 소비자가 정한다. 자동 넘김은 지원하지 않는다.",
      },
    },
  },
} satisfies Meta<typeof Carousel.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

const Items = ({ count }: { count: number }) => (
  <>
    {Array.from({ length: count }, (_, i) => (
      <Carousel.Item key={i}>
        <Card asChild className="w-full">
          <button
            type="button"
            className="cursor-pointer text-left text-body-m"
          >
            항목 {i + 1}
          </button>
        </Card>
      </Carousel.Item>
    ))}
  </>
);

const Example = ({
  layout,
  count,
  itemWidth,
}: {
  layout: CarouselLayout;
  count: number;
  itemWidth: string;
}) => (
  <div className="flex flex-col gap-8">
    <span className="text-label-m text-secondary">
      layout={layout} · {count}개 · itemWidth={itemWidth}
    </span>
    <Carousel.Root
      layout={layout}
      itemWidth={itemWidth}
      gap="var(--spacing-12)"
    >
      <Carousel.Viewport
        aria-label="예시 목록"
        className="scroll-px-16 bg-subtle px-16 py-8"
      >
        <Items count={count} />
      </Carousel.Viewport>
    </Carousel.Root>
  </div>
);

export const Scroll: Story = {
  render: () => (
    <div className="max-w-sm">
      <Example layout="scroll" count={5} itemWidth="78%" />
    </div>
  ),
};

export const Grid: Story = {
  render: () => <Example layout="grid" count={3} itemWidth="100%" />,
};

/** auto: 다 들어가면 펼치고(grid), 넘치면 스크롤한다. 창 폭을 바꿔 확인한다. */
export const Auto: Story = {
  render: () => (
    <div className="flex flex-col gap-24">
      <Example
        layout="auto"
        count={2}
        itemWidth="calc(var(--spacing-40) * 6)"
      />
      <Example
        layout="auto"
        count={6}
        itemWidth="calc(var(--spacing-40) * 6)"
      />
    </div>
  ),
};
