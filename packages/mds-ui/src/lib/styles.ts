/**
 * 부품이 함께 쓰는 클래스 조각.
 * 포커스 링: 키보드 포커스(:focus-visible)에서만 border.focus 2px + offset 2px.
 */
export const focusRing =
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-focus";

/** 스크롤 영역 안에서 잘리지 않도록 안쪽에 그리는 포커스 링. */
export const focusRingInset =
  "focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-focus";

/** 눌림 피드백: scale(0.97). 모션 줄이기 설정에서는 끈다. */
export const pressScale =
  "transition duration-fast ease-standard active:scale-97 motion-reduce:active:scale-100";
