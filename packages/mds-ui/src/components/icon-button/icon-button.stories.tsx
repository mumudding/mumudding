import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import { ChevronLeft, Close, Star } from "../../stories/story-icons";
import IconButton, {
  type IconButtonSize,
  type IconButtonVariant,
} from "./icon-button";

const meta = {
  title: "Design System/IconButton",
  component: IconButton,
  args: {
    "aria-label": "닫기",
    children: <Close />,
    variant: "default",
    size: "md",
  },
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

const variants: IconButtonVariant[] = ["default", "filled", "ghost"];
const sizes: IconButtonSize[] = ["sm", "md", "lg"];

export const Playground: Story = {};

export const VariantsAndStates: Story = {
  render: () => (
    <div className="grid grid-cols-3 items-center gap-24">
      <span className="text-caption text-tertiary">variant</span>
      <span className="text-caption text-tertiary">default</span>
      <span className="text-caption text-tertiary">disabled</span>
      {variants.map((variant) => (
        <div key={variant} className="contents">
          <span className="text-label-m text-secondary">{variant}</span>
          <div>
            <IconButton type="button" variant={variant} aria-label="이전">
              <ChevronLeft />
            </IconButton>
          </div>
          <div>
            <IconButton
              type="button"
              variant={variant}
              aria-label="이전"
              disabled
            >
              <ChevronLeft />
            </IconButton>
          </div>
        </div>
      ))}
    </div>
  ),
};

export const Sizes: Story = {
  render: () => (
    <div className="flex items-center gap-24">
      {sizes.map((size) => (
        <IconButton key={size} type="button" size={size} aria-label="닫기">
          <Close />
        </IconButton>
      ))}
    </div>
  ),
};

/** 토글: aria-pressed. 레이블은 상태와 상관없이 고정한다. */
export const Toggle: Story = {
  render: function Render() {
    const [pressed, setPressed] = useState(false);
    return (
      <div className="flex items-center gap-24">
        <IconButton
          type="button"
          aria-label="즐겨찾기"
          pressed={pressed}
          onClick={() => setPressed((v) => !v)}
        >
          <Star />
        </IconButton>
        <IconButton
          type="button"
          variant="ghost"
          aria-label="즐겨찾기"
          pressed={pressed}
          onClick={() => setPressed((v) => !v)}
        >
          <Star />
        </IconButton>
      </div>
    );
  },
};
