import { Accordion, Badge, Button, IconButton, Modal, TextArea } from "@mds/ui";
import { type FormEvent, useRef, useState } from "react";

import { CheckCircleIcon, ChevronLeftIcon } from "@/shared/components";

import {
  ETC_MAX_LENGTH,
  ETC_OPTION,
  FEEDBACK_GROUPS,
  type FeedbackGroupId,
  type FeedbackValues,
  isFeedbackDirty,
  validateFeedback,
} from "../../feedback-options";
import SelectItem from "../select-item/select-item";

export interface FeedbackFormProps {
  onSubmit: (values: FeedbackValues) => Promise<unknown>;
  /** 취소 확인 또는 완료 후 나가기 */
  onExit: () => void;
}

const emptyValues = (): FeedbackValues => ({
  selected: { bad: [], good: [] },
  etc: { bad: "", good: "" },
});

/** 건의하기 폼: 아코디언(한 번에 하나) + 선택 행 + 기타 입력 + 취소 확인 모달. */
const FeedbackForm = ({ onSubmit, onExit }: FeedbackFormProps) => {
  const [values, setValues] = useState(emptyValues);
  const [openGroup, setOpenGroup] = useState<string | null>("bad");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const keepWritingRef = useRef<HTMLButtonElement>(null);

  const dirty = isFeedbackDirty(values);

  const toggleOption = (
    group: FeedbackGroupId,
    option: string,
    checked: boolean,
  ) => {
    setValues((prev) => {
      const current = prev.selected[group];
      const next = checked
        ? [...current, option]
        : current.filter((value) => value !== option);
      return { ...prev, selected: { ...prev.selected, [group]: next } };
    });
    setError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) {
      return;
    }
    const result = validateFeedback(values);
    if (!result.ok) {
      setError(result.message);
      if (result.focusGroup) {
        setOpenGroup(result.focusGroup);
      }
      return;
    }
    setSubmitting(true);
    try {
      await onSubmit(values);
      setDone(true);
    } catch {
      setError("의견을 보내지 못했어요. 잠시 후 다시 제출해 주세요.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="flex min-h-screen flex-col">
        <div
          role="status"
          className="flex flex-1 flex-col items-center justify-center gap-12 px-16 text-center"
        >
          <CheckCircleIcon className="size-icon-xl text-status-success" />
          <h1 className="text-title-l text-primary">의견을 보냈어요</h1>
          <p className="text-body-l text-secondary">
            알려주셔서 고마워요.
            <br />
            머먹띵을 더 편하게 만드는 데 쓸게요.
          </p>
        </div>
        <div className="border-t border-subtle bg-default px-16 pt-12 pb-safe-bottom">
          <Button type="button" size="lg" fullWidth onClick={onExit}>
            홈으로
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex min-h-screen flex-col"
    >
      <header className="flex items-center gap-8 px-16 pt-16 md:px-24">
        <IconButton
          type="button"
          variant="ghost"
          aria-label="뒤로"
          className="-ml-8"
          onClick={() => setCancelOpen(true)}
        >
          <ChevronLeftIcon />
        </IconButton>
        <h1 className="text-title-m text-primary">건의하기</h1>
      </header>
      <div className="flex flex-1 flex-col gap-24 px-16 py-16 md:px-24">
        <p className="text-body-l text-secondary">
          머먹띵을 사용하면서 불편했던 점이나 좋았던 점이 있다면 편하게
          알려주세요!
        </p>

        <Accordion.Root
          type="single"
          collapsible
          value={openGroup}
          onValueChange={setOpenGroup}
        >
          {FEEDBACK_GROUPS.map((group) => {
            const selected = values.selected[group.id];
            const showEtc = selected.includes(ETC_OPTION);
            return (
              <Accordion.Item key={group.id} value={group.id}>
                <Accordion.Trigger
                  headingLevel={2}
                  meta={
                    selected.length > 0 ? (
                      <Badge tone="info">{selected.length}개 선택</Badge>
                    ) : null
                  }
                >
                  {group.title}
                </Accordion.Trigger>
                <Accordion.Content>
                  <fieldset className="flex flex-col gap-8">
                    <legend className="mb-8 text-caption text-tertiary">
                      여러 개 선택할 수 있어요
                    </legend>
                    {group.options.map((option) => (
                      <SelectItem
                        key={option}
                        label={option}
                        checked={selected.includes(option)}
                        onCheckedChange={(checked) =>
                          toggleOption(group.id, option, checked)
                        }
                      />
                    ))}
                    {showEtc && (
                      <TextArea
                        label="기타 내용"
                        hideLabel
                        rows={3}
                        maxLength={ETC_MAX_LENGTH}
                        placeholder={group.placeholder}
                        value={values.etc[group.id]}
                        onChange={(event) => {
                          const text = event.target.value;
                          setValues((prev) => ({
                            ...prev,
                            etc: { ...prev.etc, [group.id]: text },
                          }));
                          setError("");
                        }}
                      />
                    )}
                  </fieldset>
                </Accordion.Content>
              </Accordion.Item>
            );
          })}
        </Accordion.Root>

        <p
          role="alert"
          className="text-label-m text-status-danger empty:hidden"
        >
          {error}
        </p>
      </div>

      <div className="sticky bottom-0 flex gap-8 border-t border-subtle bg-default px-16 pt-12 pb-safe-bottom">
        <Button
          type="button"
          size="lg"
          variant="secondary"
          className="flex-1"
          onClick={() => setCancelOpen(true)}
        >
          취소
        </Button>
        <Button type="submit" size="lg" className="flex-2" loading={submitting}>
          제출
        </Button>
      </div>

      <Modal.Root open={cancelOpen} onOpenChange={setCancelOpen}>
        <Modal.Portal>
          <Modal.Overlay />
          <Modal.Content
            initialFocus={keepWritingRef}
            className="flex flex-col gap-8"
          >
            <Modal.Title>
              {dirty ? "작성한 내용이 사라져요" : "건의하기를 취소할까요?"}
            </Modal.Title>
            <Modal.Description>
              {dirty
                ? "선택하거나 입력한 내용은 저장되지 않아요. 정말 취소할까요?"
                : "정말 취소할까요?"}
            </Modal.Description>
            <div className="mt-16 flex gap-8">
              <Modal.Close>
                <Button
                  ref={keepWritingRef}
                  type="button"
                  size="lg"
                  variant="secondary"
                  className="flex-1"
                >
                  계속 작성
                </Button>
              </Modal.Close>
              <Button
                type="button"
                size="lg"
                variant={dirty ? "danger" : "primary"}
                className="flex-1"
                onClick={onExit}
              >
                취소하기
              </Button>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    </form>
  );
};

export default FeedbackForm;
