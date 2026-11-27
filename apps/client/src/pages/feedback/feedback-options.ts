/** 건의하기 선택지와 검증 규칙(프로토타입 ⑨ 건의하기 기준). */

export type FeedbackGroupId = "bad" | "good";

export interface FeedbackGroup {
  id: FeedbackGroupId;
  title: string;
  placeholder: string;
  options: string[];
}

export const ETC_OPTION = "기타 (직접 입력)";
export const ETC_MAX_LENGTH = 300;

export const FEEDBACK_GROUPS: FeedbackGroup[] = [
  {
    id: "bad",
    title: "어떤 점이 불편했나요?",
    placeholder: "불편했던 점을 자유롭게 적어 주세요",
    options: [
      "메뉴 정보가 실제와 달라요",
      "운영 시간이나 가격이 틀려요",
      "원하는 식당·메뉴를 찾기 어려워요",
      "화면이 느리거나 오류가 나요",
      "글씨나 버튼이 보기 불편해요",
      ETC_OPTION,
    ],
  },
  {
    id: "good",
    title: "어떤 점이 좋았나요?",
    placeholder: "좋았던 점을 자유롭게 적어 주세요",
    options: [
      "오늘 메뉴를 한눈에 볼 수 있어요",
      "여러 식당을 한 곳에서 비교할 수 있어요",
      "운영 시간과 상태를 바로 알 수 있어요",
      "이번 주 메뉴를 미리 볼 수 있어요",
      "화면이 깔끔하고 보기 편해요",
      ETC_OPTION,
    ],
  },
];

export interface FeedbackValues {
  selected: Record<FeedbackGroupId, string[]>;
  etc: Record<FeedbackGroupId, string>;
}

export type FeedbackValidation =
  { ok: true } | { ok: false; message: string; focusGroup?: FeedbackGroupId };

export function validateFeedback(values: FeedbackValues): FeedbackValidation {
  const anySelected = FEEDBACK_GROUPS.some(
    (group) => values.selected[group.id].length > 0,
  );
  if (!anySelected) {
    return {
      ok: false,
      message: "불편했던 점이나 좋았던 점을 하나 이상 골라 주세요.",
    };
  }
  const missingEtc = FEEDBACK_GROUPS.find(
    (group) =>
      values.selected[group.id].includes(ETC_OPTION) &&
      !values.etc[group.id].trim(),
  );
  if (missingEtc) {
    return {
      ok: false,
      message: "기타를 골랐다면 내용을 적어 주세요.",
      focusGroup: missingEtc.id,
    };
  }
  return { ok: true };
}

export function isFeedbackDirty(values: FeedbackValues): boolean {
  return FEEDBACK_GROUPS.some(
    (group) =>
      values.selected[group.id].length > 0 ||
      values.etc[group.id].trim().length > 0,
  );
}
