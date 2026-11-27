import type { MenuOfDay } from "@/shared/types/domain";

const TAG = /^\*([^*\s][^*]*)\*\s*/;
const CAPTION = /\[([^\]]*)\]/;

/** 품목 안의 '*'를 화면 구분자 ' · '로 바꾼다. */
const normalizeItem = (item: string) =>
  item
    .split("*")
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" · ");

/**
 * 원본 식단 문자열 → 하루치 메뉴.
 * - 첫 줄 맨 앞 `*신메뉴DAY*` → tag
 * - `[설명]` → caption(본문에서는 뺀다)
 * - 첫 줄의 나머지는 메인, 이후 줄은 구성(빈 줄은 무시)
 * - 품목 안의 '*' → ' · '
 * 입력이 비어 있으면 null.
 */
export function parseSourceMenu(raw: string): MenuOfDay | null {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const [head, ...rest] = lines;
  if (!head) {
    return null;
  }

  let firstLine = head;
  let tag: string | undefined;
  const tagMatch = TAG.exec(firstLine);
  if (tagMatch) {
    tag = tagMatch[1]?.trim();
    firstLine = firstLine.slice(tagMatch[0].length);
  }

  let caption: string | undefined;
  const captionMatch = CAPTION.exec(firstLine);
  if (captionMatch) {
    caption = captionMatch[1]?.trim() || undefined;
    firstLine = firstLine.replace(captionMatch[0], "");
  }

  const main = normalizeItem(firstLine);
  if (!main) {
    return null;
  }

  return {
    ...(tag ? { tag } : {}),
    main,
    ...(caption ? { caption } : {}),
    sides: rest.map(normalizeItem).filter(Boolean),
  };
}
