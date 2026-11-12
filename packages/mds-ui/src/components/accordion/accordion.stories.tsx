import type { Meta, StoryObj } from "@storybook/react-vite";

import Badge from "../badge/badge";
import Accordion from "./accordion";

const meta = {
  title: "Design System/Accordion",
  component: Accordion.Root,
  args: { type: "single" },
} satisfies Meta<typeof Accordion.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

const items = [
  { value: "a", title: "첫 번째 질문", body: "첫 번째 답변이에요." },
  { value: "b", title: "두 번째 질문", body: "두 번째 답변이에요." },
  { value: "c", title: "세 번째 질문", body: "세 번째 답변이에요." },
];

/** single + collapsible: 한 번에 하나만 열리고, 열린 항목을 다시 누르면 닫힌다. */
export const SingleCollapsible: Story = {
  render: () => (
    <div className="w-full max-w-sm">
      <Accordion.Root type="single" defaultValue="a" collapsible>
        {items.map((item) => (
          <Accordion.Item key={item.value} value={item.value}>
            <Accordion.Trigger
              meta={
                item.value === "a" ? <Badge tone="info">2개 선택</Badge> : null
              }
            >
              {item.title}
            </Accordion.Trigger>
            <Accordion.Content className="text-body-s text-secondary">
              {item.body}
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </div>
  ),
};

export const Multiple: Story = {
  render: () => (
    <div className="w-full max-w-sm">
      <Accordion.Root type="multiple" defaultValue={["a", "c"]}>
        {items.map((item) => (
          <Accordion.Item key={item.value} value={item.value}>
            <Accordion.Trigger>{item.title}</Accordion.Trigger>
            <Accordion.Content className="text-body-s text-secondary">
              {item.body}
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>
    </div>
  ),
};
