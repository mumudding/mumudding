import { type CSSProperties, type FocusEvent, useMemo } from "react";

/**
 * scroll: 가로 스크롤 + scroll-snap.
 * grid: 아이템 수만큼 같은 폭의 열.
 * auto: n × itemWidth + (n − 1) × gap ≤ 컨테이너 폭이면 grid처럼 펼치고, 넘치면 scroll.
 */
export type CarouselLayout = "auto" | "scroll" | "grid";

export interface UseCarouselOptions {
  layout?: CarouselLayout;
  itemWidth?: string;
  gap?: string;
}

/**
 * 헤드리스 캐러셀. 동작과 접근성(목록 시맨틱, 스냅, 포커스된 아이템 노출)만 제공하고 모양은 소비자가 정한다.
 * 자동 넘김은 지원하지 않는다(의도된 제외).
 */
export function useCarousel({
  layout = "scroll",
  itemWidth = "100%",
  gap = "0",
}: UseCarouselOptions = {}) {
  return useMemo(() => {
    const viewportStyle = (itemCount: number): CSSProperties =>
      layout === "grid"
        ? {
            display: "grid",
            gridTemplateColumns: `repeat(${Math.max(itemCount, 1)}, minmax(0, 1fr))`,
            gap,
          }
        : {
            display: "flex",
            gap,
            overflowX: "auto",
            scrollSnapType: "x mandatory",
            scrollbarWidth: "none",
          };

    const itemStyle: CSSProperties =
      layout === "grid"
        ? { display: "flex", minWidth: 0 }
        : layout === "auto"
          ? {
              display: "flex",
              flex: `1 0 ${itemWidth}`,
              scrollSnapAlign: "start",
            }
          : {
              display: "flex",
              flex: `0 0 ${itemWidth}`,
              scrollSnapAlign: "start",
            };

    const handleItemFocus = (event: FocusEvent<HTMLElement>) => {
      const item = event.currentTarget;
      const viewport = item.parentElement;
      if (!viewport || layout === "grid") {
        return;
      }
      const padding =
        parseFloat(getComputedStyle(viewport).scrollPaddingLeft) || 0;
      const left = item.offsetLeft - padding;
      const right =
        item.offsetLeft + item.offsetWidth + padding - viewport.clientWidth;
      if (viewport.scrollLeft > left) {
        viewport.scrollTo({ left });
      } else if (viewport.scrollLeft < right) {
        viewport.scrollTo({ left: right });
      }
    };

    return { layout, viewportStyle, itemStyle, handleItemFocus };
  }, [layout, itemWidth, gap]);
}
