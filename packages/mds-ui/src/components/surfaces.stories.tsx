import type { Meta, StoryObj } from "@storybook/react-vite";

import { Calendar, External } from "../stories/story-icons";
import Button from "./button/button";
import Card from "./card/card";
import EmptyState from "./empty-state/empty-state";
import Skeleton from "./skeleton/skeleton";

const meta = {
  title: "Design System/Card · Skeleton · EmptyState",
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const CardVariants: Story = {
  name: "Card",
  render: () => (
    <div className="grid max-w-md grid-cols-2 gap-16 bg-subtle p-24">
      <Card elevation={1} padding="md">
        elevation 1 · padding md
      </Card>
      <Card elevation={0} padding="md" className="border border-default">
        elevation 0 · padding md
      </Card>
      <Card as="article" elevation={1} padding="sm" aria-label="예시 글">
        as article · padding sm
      </Card>
      <Card asChild elevation={1}>
        <button type="button" className="cursor-pointer text-left">
          asChild · 버튼 표면
        </button>
      </Card>
    </div>
  ),
};

/** aria-hidden. 쉬머는 모션 줄이기 설정에서 정지한다. */
export const SkeletonShapes: Story = {
  name: "Skeleton",
  render: () => (
    <Card className="flex max-w-xs flex-col gap-8" aria-busy="true">
      <div className="flex items-center gap-8">
        <Skeleton shape="circle" className="size-24" />
        <Skeleton className="h-16 w-1/2" />
      </div>
      <Skeleton className="h-20 w-full" />
      <Skeleton className="h-16 w-3/4" />
    </Card>
  ),
};

export const EmptyStateExample: Story = {
  name: "EmptyState",
  render: () => (
    <Card className="max-w-sm">
      <EmptyState
        icon={<Calendar />}
        title="아직 내용이 없어요"
        description="새 항목이 생기면 여기에 보여요."
        action={
          <Button type="button" variant="secondary" trailingIcon={<External />}>
            원문 보기
          </Button>
        }
      />
    </Card>
  ),
};
