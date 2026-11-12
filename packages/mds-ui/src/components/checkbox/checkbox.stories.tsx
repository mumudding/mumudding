import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import Checkbox from "./checkbox";

const meta = {
  title: "Design System/Checkbox",
  component: Checkbox,
  args: { label: "알림 받기" },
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

/** 제어: checked + onCheckedChange */
export const Controlled: Story = {
  render: function Render() {
    const [checked, setChecked] = useState(false);
    return (
      <Checkbox
        label={checked ? "켜짐" : "꺼짐"}
        checked={checked}
        onCheckedChange={setChecked}
      />
    );
  },
};
