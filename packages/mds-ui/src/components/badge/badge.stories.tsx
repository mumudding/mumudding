import type { Meta, StoryObj } from "@storybook/react-vite";

import { Clock } from "../../stories/story-icons";
import Badge from "./badge";

const meta = {
  title: "Design System/Badge",
  component: Badge,
  args: { children: "완료", tone: "success", dot: true },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

/** tone × variant × size. 허용되지 않는 조합(neutral solid, highlight subtle/outline, solid의 점)은 타입에서 막혀 있다. */
export const Matrix: Story = {
  render: () => (
    <div className="flex flex-col gap-16">
      {(["sm", "md"] as const).map((size) => (
        <div key={size} className="flex flex-col gap-12">
          <span className="text-label-m text-secondary">size {size}</span>
          <div className="flex flex-wrap items-center gap-8">
            <Badge size={size} tone="success" dot>
              완료
            </Badge>
            <Badge size={size} tone="info">
              진행 예정
            </Badge>
            <Badge size={size} tone="danger">
              중단
            </Badge>
            <Badge size={size} tone="neutral">
              대기
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-8">
            <Badge size={size} variant="solid" tone="success">
              완료
            </Badge>
            <Badge size={size} variant="solid" tone="info">
              진행 예정
            </Badge>
            <Badge size={size} variant="solid" tone="danger">
              중단
            </Badge>
            <Badge size={size} variant="solid" tone="highlight">
              강조
            </Badge>
          </div>
          <div className="flex flex-wrap items-center gap-8">
            <Badge size={size} variant="outline" tone="success" dot>
              완료
            </Badge>
            <Badge size={size} variant="outline" tone="info">
              진행 예정
            </Badge>
            <Badge size={size} variant="outline" tone="danger">
              중단
            </Badge>
            <Badge size={size} variant="outline" tone="neutral">
              참고용
            </Badge>
          </div>
        </div>
      ))}
    </div>
  ),
};

export const LeadingIcon: Story = {
  render: () => (
    <div className="flex items-center gap-8">
      <Badge tone="info" icon={<Clock />}>
        예약
      </Badge>
      <Badge size="md" tone="neutral" icon={<Clock />}>
        예약
      </Badge>
    </div>
  ),
};
