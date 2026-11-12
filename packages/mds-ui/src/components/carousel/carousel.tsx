import {
  Children,
  type ComponentProps,
  createContext,
  useContext,
} from "react";

import { useCarousel, type UseCarouselOptions } from "./use-carousel";

type CarouselContextValue = ReturnType<typeof useCarousel>;

const CarouselContext = createContext<CarouselContextValue | null>(null);

function useCarouselContext(part: string) {
  const context = useContext(CarouselContext);
  if (!context) {
    throw new Error(`Carousel.${part} must be used within Carousel.Root`);
  }
  return context;
}

/* ---------------------------------- Root --------------------------------- */

export type CarouselRootProps = ComponentProps<"div"> & UseCarouselOptions;

const Root = ({ layout, itemWidth, gap, ...props }: CarouselRootProps) => {
  const carousel = useCarousel({ layout, itemWidth, gap });
  return (
    <CarouselContext value={carousel}>
      <div data-layout={carousel.layout} {...props} />
    </CarouselContext>
  );
};

/* -------------------------------- Viewport -------------------------------- */

const Viewport = ({ style, children, ...props }: ComponentProps<"ul">) => {
  const { viewportStyle } = useCarouselContext("Viewport");
  return (
    <ul
      style={{
        listStyle: "none",
        margin: 0,
        ...viewportStyle(Children.count(children)),
        ...style,
      }}
      {...props}
    >
      {children}
    </ul>
  );
};

/* ---------------------------------- Item --------------------------------- */

const Item = ({ style, onFocus, ...props }: ComponentProps<"li">) => {
  const { itemStyle, handleItemFocus } = useCarouselContext("Item");
  return (
    <li
      style={{ ...itemStyle, ...style }}
      onFocus={(event) => {
        handleItemFocus(event);
        onFocus?.(event);
      }}
      {...props}
    />
  );
};

const Carousel = { Root, Viewport, Item };

export default Carousel;
