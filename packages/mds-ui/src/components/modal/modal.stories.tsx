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
          "헤드리스 컴파운드: Root/Trigger/Portal/Overlay/Content/Title/Description/Close. 부품은 열림 상태, 포털, 포커스 트랩, 첫 포커스, 포커스 복귀, Esc, 배경 스크롤 잠금, role·aria 연결을 맡고, 내용 구성과 버튼 배치는 사용처가 정한다. 바깥 클릭 닫힘은 Root의 dismissOnOverlay(기본 false).",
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
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content size="sm" className="flex flex-col gap-8">
          <Modal.Title>저장할 수 없어요</Modal.Title>
          <Modal.Description>잠시 후 다시 시도해 주세요.</Modal.Description>
          <Modal.Close>
            <Button type="button" size="lg" fullWidth className="mt-16">
              확인
            </Button>
          </Modal.Close>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  ),
};

/** 선택형(파괴적): 첫 포커스는 안전한 쪽(initialFocus). 버튼은 사용처가 1:1로 배치한다. */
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
          <Modal.Portal>
            <Modal.Overlay />
            <Modal.Content
              initialFocus={keepRef}
              className="flex flex-col gap-8"
            >
              <Modal.Title>작성한 내용이 사라져요</Modal.Title>
              <Modal.Description>정말 나갈까요?</Modal.Description>
              <div className="mt-16 flex gap-8">
                <Modal.Close>
                  <Button
                    ref={keepRef}
                    type="button"
                    size="lg"
                    variant="secondary"
                    className="flex-1"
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
                    className="flex-1"
                    onClick={() => setResult("나가기")}
                  >
                    나가기
                  </Button>
                </Modal.Close>
              </div>
            </Modal.Content>
          </Modal.Portal>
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
    <Modal.Root dismissOnOverlay>
      <Modal.Trigger>
        <Button type="button" variant="secondary">
          바깥 클릭으로 닫히는 모달
        </Button>
      </Modal.Trigger>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content size="sm" className="flex flex-col gap-8">
          <Modal.Title>바깥을 눌러 닫을 수 있어요</Modal.Title>
          <Modal.Description>
            Root에 dismissOnOverlay를 켠 예시예요.
          </Modal.Description>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  ),
};
