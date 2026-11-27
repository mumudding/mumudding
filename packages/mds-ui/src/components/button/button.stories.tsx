import type { Meta, StoryObj } from "@storybook/react-vite";

import { ChevronRight, External } from "../../stories/story-icons";
import Button, { type ButtonSize, type ButtonVariant } from "./button";

const meta = {
  title: "Design System/Button",
  component: Button,
  args: { children: "저장하기", variant: "primary", size: "md" },
  argTypes: {
    variant: {
      control: "inline-radio",
      options: ["primary", "secondary", "ghost", "neutral", "danger", "link"],
    },
    size: { control: "inline-radio", options: ["sm", "md", "touch", "lg"] },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

const variants: ButtonVariant[] = [
  "primary",
  "secondary",
  "ghost",
  "neutral",
  "danger",
  "link",
];
const sizes: ButtonSize[] = ["sm", "md", "touch", "lg"];

export const Playground: Story = {};

export const VariantsAndStates: Story = {
  render: () => (
    <div className="grid grid-cols-4 items-center gap-16">
      <span className="text-caption text-tertiary">variant</span>
      <span className="text-caption text-tertiary">default</span>
      <span className="text-caption text-tertiary">disabled</span>
      <span className="text-caption text-tertiary">loading</span>
      {variants.map((variant) => (
        <div key={variant} className="contents">
          <span className="text-label-m text-secondary">{variant}</span>
          <div>
            <Button type="button" variant={variant}>
              저장하기
            </Button>
          </div>
          <div>
            <Button type="button" variant={variant} disabled>
              저장하기
            </Button>
          </div>
          <div>
            <Button type="button" variant={variant} loading>
              저장하기
            </Button>
          </div>
        </div>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-16">
      {sizes.map((size) => (
        <Button key={size} type="button" size={size}>
          크기 {size}
        </Button>
      ))}
    </div>
  ),
};

export const Icons: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-16">
      <Button type="button" variant="secondary" trailingIcon={<External />}>
        원문 보기
      </Button>
      <Button type="button" variant="ghost" trailingIcon={<ChevronRight />}>
        다음 보기
      </Button>
      <Button
        type="button"
        size="sm"
        variant="neutral"
        leadingIcon={<External />}
      >
        공유
      </Button>
    </div>
  ),
};

export const FullWidthPair: Story = {
  name: "Full width · 하단 1:2 배치",
  render: () => (
    <div className="flex w-full max-w-sm gap-8">
      <Button type="button" variant="secondary" size="lg" className="flex-1">
        취소
      </Button>
      <Button type="button" size="lg" className="flex-2">
        제출
      </Button>
    </div>
  ),
};

export const AsChildLink: Story = {
  name: "asChild · 링크",
  render: () => (
    <Button asChild variant="secondary">
      <a href="https://example.com" target="_blank" rel="noreferrer">
        외부 링크로 이동
      </a>
    </Button>
  ),
};
