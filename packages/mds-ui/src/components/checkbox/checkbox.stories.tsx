import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import Checkbox from "./checkbox";

const meta = {
  title: "Design System/Checkbox",
  component: Checkbox,
  args: { label: "알림 받기", appearance: "default" },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const States: Story = {
  render: () => (
    <div className="flex flex-col gap-12">
      <Checkbox label="선택 안 됨" />
      <Checkbox label="선택됨" defaultChecked />
      <Checkbox label="비활성" disabled />
      <Checkbox label="설명 포함" description="보조 설명 문구예요" />
    </div>
  ),
};

/** card: 선택 시 bg.selected + border.selected. label 전체가 터치 영역이다. */
export const CardAppearance: Story = {
  name: "Card 행 · 제어",
  render: function Render() {
    const options = ["첫 번째 선택지", "두 번째 선택지", "세 번째 선택지"];
    const [checked, setChecked] = useState<string[]>([options[1] ?? ""]);
    return (
      <fieldset className="flex w-full max-w-sm flex-col gap-8">
        <legend className="mb-8 text-label-m text-secondary">
          여러 개 선택할 수 있어요
        </legend>
        {options.map((option) => (
          <Checkbox
            key={option}
            appearance="card"
            label={option}
            checked={checked.includes(option)}
            onCheckedChange={(next) =>
              setChecked((prev) =>
                next ? [...prev, option] : prev.filter((v) => v !== option),
              )
            }
          />
        ))}
      </fieldset>
    );
  },
};
