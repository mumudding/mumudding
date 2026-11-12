import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef, useState } from "react";

import Button from "../button/button";
import Modal from "./modal";

const meta = {
  title: "Design System/Modal",
  component: Modal.Root,
  parameters: {
    docs: {
      description: {
        component:
          "role=alertdialog, 포털, 배경 스크롤 잠금, 포커스 트랩, Esc로 닫힘, 닫히면 트리거로 포커스 복귀. 바깥 클릭 닫힘은 dismissOnOverlay(기본 false).",
      },
    },
  },
} satisfies Meta<typeof Modal.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

/** 확인형: 버튼 1개, 작은 폭. */
export const Alert: Story = {
  args: { children: null },
  render: () => (
    <Modal.Root>
      <Modal.Trigger>
        <Button type="button">확인형 열기</Button>
      </Modal.Trigger>
      <Modal.Content size="sm">
        <Modal.Title>저장할 수 없어요</Modal.Title>
        <Modal.Description>잠시 후 다시 시도해 주세요.</Modal.Description>
        <Modal.Actions>
          <Modal.Close>
            <Button type="button" size="lg">
              확인
            </Button>
          </Modal.Close>
        </Modal.Actions>
      </Modal.Content>
    </Modal.Root>
  ),
};

/** 선택형(파괴적): 첫 포커스는 안전한 쪽(initialFocus). */
export const ConfirmDestructive: Story = {
  args: { children: null },
  render: function Render() {
    const keepRef = useRef<HTMLButtonElement>(null);
    const [result, setResult] = useState("");
    return (
      <div className="flex flex-col items-start gap-12">
        <Modal.Root>
          <Modal.Trigger>
            <Button type="button" variant="danger">
              선택형 열기
            </Button>
          </Modal.Trigger>
          <Modal.Content initialFocus={keepRef}>
            <Modal.Title>작성한 내용이 사라져요</Modal.Title>
            <Modal.Description>정말 나갈까요?</Modal.Description>
            <Modal.Actions>
              <Modal.Close>
                <Button
                  ref={keepRef}
                  type="button"
                  size="lg"
                  variant="secondary"
                  onClick={() => setResult("계속 작성")}
                >
                  계속 작성
                </Button>
              </Modal.Close>
              <Modal.Close>
                <Button
                  type="button"
                  size="lg"
                  variant="danger"
                  onClick={() => setResult("나가기")}
                >
                  나가기
                </Button>
              </Modal.Close>
            </Modal.Actions>
          </Modal.Content>
        </Modal.Root>
        <p className="text-caption text-tertiary">
          마지막 선택: {result || "없음"}
        </p>
      </div>
    );
  },
};

export const DismissOnOverlay: Story = {
  args: { children: null },
  render: () => (
    <Modal.Root>
      <Modal.Trigger>
        <Button type="button" variant="secondary">
          바깥 클릭으로 닫히는 모달
        </Button>
      </Modal.Trigger>
      <Modal.Content size="sm" dismissOnOverlay>
        <Modal.Title>바깥을 눌러 닫을 수 있어요</Modal.Title>
        <Modal.Description>dismissOnOverlay를 켠 예시예요.</Modal.Description>
        <Modal.Actions>
          <Modal.Close>
            <Button type="button" size="lg">
              닫기
            </Button>
          </Modal.Close>
        </Modal.Actions>
      </Modal.Content>
    </Modal.Root>
  ),
};
