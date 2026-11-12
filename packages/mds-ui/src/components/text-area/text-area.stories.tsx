import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";

import TextArea from "./text-area";

const meta = {
  title: "Design System/TextArea",
  component: TextArea,
  args: { label: "의견", placeholder: "자유롭게 적어 주세요", maxLength: 300 },
} satisfies Meta<typeof TextArea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
  render: (args) => (
    <div className="w-full max-w-sm">
      <TextArea {...args} />
    </div>
  ),
};

export const States: Story = {
  render: () => (
    <div className="flex w-full max-w-sm flex-col gap-24">
      <TextArea label="기본" placeholder="입력해 주세요" />
      <TextArea
        label="글자 수 + 설명"
        description="최대 300자까지 쓸 수 있어요"
        maxLength={300}
        defaultValue="미리 들어 있는 내용"
      />
      <TextArea label="오류" maxLength={300} error="내용을 적어 주세요." />
      <TextArea
        label="라벨 숨김"
        hideLabel
        placeholder="라벨은 스크린리더에만 읽혀요"
      />
      <TextArea label="비활성" disabled defaultValue="수정할 수 없어요" />
    </div>
  ),
};

export const Controlled: Story = {
  render: function Render() {
    const [value, setValue] = useState("");
    return (
      <div className="w-full max-w-sm">
        <TextArea
          label="제어 입력"
          maxLength={50}
          value={value}
          onChange={(event) => setValue(event.target.value)}
        />
      </div>
    );
  },
};
