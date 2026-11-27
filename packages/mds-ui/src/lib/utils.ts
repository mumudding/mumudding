import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/*
 * tailwind-merge는 Tailwind 기본 클래스 이름만 안다.
 * 토큰 클래스 이름(@mds/token)을 알려 주지 않으면 text-title-l(크기)과 text-primary(색)를 같은 종류로 보고 하나를 지운다.
 * 아래 이름은 @mds/token의 typography.css · scale.css와 같아야 한다. 토큰 이름을 바꾸면 함께 고친다.
 * (숫자 spacing, radius, shadow, 색 이름은 기본 규칙으로 올바르게 처리되어 등록하지 않는다.)
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "display",
        "title-l",
        "title-m",
        "title-s",
        "heading",
        "label-l",
        "body-l",
        "body-m",
        "body-s",
        "label-m",
        "label-s",
        "caption",
      ],
      spacing: [
        "safe-bottom",
        "control-sm",
        "control-md",
        "control-lg",
        "row",
        "row-lg",
        "label",
        "sticky-offset",
        "icon-sm",
        "icon-xl",
        "card-w",
        "card-h",
      ],
      ease: ["enter", "standard", "exit"],
    },
    classGroups: {
      duration: [{ duration: ["slow", "normal", "fast"] }],
      z: [{ z: ["sticky", "overlay", "modal"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
