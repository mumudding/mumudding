export const MENU_TEXT_LIMITS = {
  tag: 30,
  main: 100,
  caption: 100,
  side: 50,
  sides: 20,
} as const;

const joinStarParts = (text: string) =>
  text
    .split("*")
    .map((part) => part.trim())
    .filter(Boolean)
    .join(" · ");

export function normalizeMenuText<
  T extends {
    tag: string | null;
    main: string;
    caption: string | null;
    sides: string[];
  },
>(menu: T): T {
  const tag = menu.tag?.replace(/^\*+|\*+$/g, "").trim() || null;
  const caption = menu.caption ? joinStarParts(menu.caption) || null : null;
  return {
    ...menu,
    tag,
    main: joinStarParts(menu.main) || menu.main.trim(),
    caption,
    sides: menu.sides.map(joinStarParts).filter(Boolean),
  };
}

export function findMenuTextOverflow(menu: {
  tag: string | null;
  main: string;
  caption: string | null;
  sides: string[];
}): string | null {
  if (menu.tag && menu.tag.length > MENU_TEXT_LIMITS.tag) {
    return `tag는 ${MENU_TEXT_LIMITS.tag}자 이하여야 합니다.`;
  }
  if (menu.main.length > MENU_TEXT_LIMITS.main) {
    return `main은 ${MENU_TEXT_LIMITS.main}자 이하여야 합니다('*'는 ' · '로 바뀌어 길이가 늘어납니다).`;
  }
  if (menu.caption && menu.caption.length > MENU_TEXT_LIMITS.caption) {
    return `caption은 ${MENU_TEXT_LIMITS.caption}자 이하여야 합니다('*'는 ' · '로 바뀌어 길이가 늘어납니다).`;
  }
  if (menu.sides.some((side) => side.length > MENU_TEXT_LIMITS.side)) {
    return `sides의 각 항목은 ${MENU_TEXT_LIMITS.side}자 이하여야 합니다('*'는 ' · '로 바뀌어 길이가 늘어납니다).`;
  }
  return null;
}
