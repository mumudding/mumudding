import {
  type ComponentProps,
  createContext,
  type KeyboardEvent,
  type ReactNode,
  useContext,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { mergeRefs } from "../../lib/merge-refs";
import { focusRing, focusRingInset } from "../../lib/styles";
import { useControllableState } from "../../lib/use-controllable-state";
import { cn } from "../../lib/utils";

export type TabsVariant = "underline" | "segmented";

interface TabsContextValue {
  value: string;
  select: (value: string) => void;
  variant: TabsVariant;
  fill: boolean;
  idFor: (kind: "tab" | "panel", value: string) => string;
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext(part: string) {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error(`Tabs.${part} must be used within Tabs.Root`);
  }
  return context;
}

/* ---------------------------------- Root --------------------------------- */

type TabsVariantProps =
  | {
      variant?: "underline";
      fill?: boolean;
    }
  | { variant: "segmented"; fill?: never };

export type TabsRootProps = Omit<ComponentProps<"div">, "defaultValue"> &
  TabsVariantProps & {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
  };

const Root = ({
  value: valueProp,
  defaultValue = "",
  onValueChange,
  variant = "underline",
  fill = false,
  children,
  ...props
}: TabsRootProps) => {
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
  });
  const baseId = useId();
  const idFor = (kind: "tab" | "panel", tabValue: string) =>
    `${baseId}-${kind}-${tabValue.replace(/\s+/g, "-")}`;

  return (
    <TabsContext
      value={{ value, select: setValue, variant, fill: !!fill, idFor }}
    >
      <div {...props}>{children}</div>
    </TabsContext>
  );
};

/* ---------------------------------- List --------------------------------- */

type ListLabelProps =
  | { "aria-label": string; "aria-labelledby"?: string }
  | { "aria-label"?: string; "aria-labelledby": string };

export type TabsListProps = Omit<
  ComponentProps<"div">,
  "role" | "aria-label" | "aria-labelledby"
> &
  ListLabelProps;

function getTabs(list: HTMLElement | null) {
  if (!list) {
    return [];
  }
  return Array.from(list.querySelectorAll<HTMLElement>('[role="tab"]'));
}

function handleTabKeyDown(
  event: KeyboardEvent<HTMLDivElement>,
  select: (value: string) => void,
) {
  const tabs = getTabs(event.currentTarget);
  const current = tabs.indexOf(document.activeElement as HTMLElement);
  if (current === -1) {
    return;
  }

  let next: number;
  switch (event.key) {
    case "ArrowRight":
      next = (current + 1) % tabs.length;
      break;
    case "ArrowLeft":
      next = (current - 1 + tabs.length) % tabs.length;
      break;
    case "Home":
      next = 0;
      break;
    case "End":
      next = tabs.length - 1;
      break;
    default:
      return;
  }
  event.preventDefault();
  const target = tabs[next];
  target?.focus();
  const nextValue = target?.dataset.value;
  if (nextValue !== undefined) {
    select(nextValue);
  }
}

function readEdges(list: HTMLElement) {
  const max = list.scrollWidth - list.clientWidth;
  return { start: list.scrollLeft > 0, end: list.scrollLeft < max - 1 };
}

const List = (props: TabsListProps) => {
  const { variant } = useTabsContext("List");
  return variant === "segmented" ? (
    <SegmentedList {...props} />
  ) : (
    <UnderlineList {...props} />
  );
};

const UnderlineList = ({
  className,
  children,
  ref,
  onScroll,
  ...props
}: TabsListProps) => {
  const { value, select, fill } = useTabsContext("List");
  const listRef = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: false, end: false });

  // 끝 페이드: 그리기 전에 측정해 첫 화면부터 페이드가 보이게 하고, 크기가 바뀌면 다시 잰다.
  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) {
      return;
    }
    const measure = () => setEdges(readEdges(list));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, []);

  // 선택 탭이 스크롤 영역 밖이면 scroll-padding만큼 띄워 보이게 한다(페이지 세로 스크롤은 건드리지 않음).
  // 그린 뒤 스크롤하면 탭 목록이 한 번 튀므로 그리기 전에 맞춘다.
  useLayoutEffect(() => {
    const list = listRef.current;
    const tab = getTabs(list).find((el) => el.dataset.value === value);
    if (!list || !tab) {
      return;
    }
    const padding = parseFloat(getComputedStyle(list).scrollPaddingLeft) || 0;
    const left = tab.offsetLeft - padding;
    const right = tab.offsetLeft + tab.offsetWidth + padding - list.clientWidth;
    if (list.scrollLeft > left) {
      list.scrollTo({ left });
    } else if (list.scrollLeft < right) {
      list.scrollTo({ left: right });
    }
  }, [value]);

  const fade = "var(--spacing-32)";
  const maskImage =
    edges.start || edges.end
      ? `linear-gradient(to right, ${edges.start ? "transparent" : "black"}, black ${fade}, black calc(100% - ${fade}), ${edges.end ? "transparent" : "black"})`
      : undefined;

  return (
    <div
      ref={mergeRefs(listRef, ref)}
      role="tablist"
      aria-orientation="horizontal"
      onKeyDown={(event) => handleTabKeyDown(event, select)}
      onScroll={(event) => {
        setEdges(readEdges(event.currentTarget));
        onScroll?.(event);
      }}
      style={{ maskImage, WebkitMaskImage: maskImage }}
      className={cn(
        "relative flex overflow-x-auto border-b border-subtle [scrollbar-width:none] [&::-webkit-scrollbar]:hidden",
        fill ? "" : "scroll-px-16 px-8",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
};

const SegmentedList = ({
  className,
  children,
  ref,
  ...props
}: TabsListProps) => {
  const { value, select } = useTabsContext("List");
  const listRef = useRef<HTMLDivElement>(null);
  const measuredValueRef = useRef(value);
  const listSizeRef = useRef({ width: 0, height: 0 });
  const [thumb, setThumb] = useState<{
    left: number;
    top: number;
    width: number;
    height: number;
    animate: boolean;
  } | null>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) {
      return;
    }
    const measure = (animate: boolean) => {
      if (list.clientWidth === 0) {
        return;
      }
      listSizeRef.current = {
        width: list.clientWidth,
        height: list.clientHeight,
      };
      const tab = getTabs(list).find((el) => el.dataset.value === value);
      setThumb(
        tab
          ? {
              left: tab.offsetLeft,
              top: tab.offsetTop,
              width: tab.offsetWidth,
              height: tab.offsetHeight,
              animate,
            }
          : null,
      );
    };
    const valueChanged = measuredValueRef.current !== value;
    measuredValueRef.current = value;
    measure(valueChanged);
    const observer = new ResizeObserver(() => {
      const { width, height } = listSizeRef.current;
      if (list.clientWidth === width && list.clientHeight === height) {
        return;
      }
      measure(false);
    });
    observer.observe(list);
    return () => observer.disconnect();
  }, [value]);

  return (
    <div
      ref={mergeRefs(listRef, ref)}
      role="tablist"
      aria-orientation="horizontal"
      onKeyDown={(event) => handleTabKeyDown(event, select)}
      className={cn(
        "relative grid auto-cols-fr grid-flow-col rounded-lg bg-muted p-4",
        className,
      )}
      {...props}
    >
      {thumb && (
        <span
          aria-hidden="true"
          className={cn(
            "absolute top-0 left-0 rounded-md bg-elevated shadow-elevation-1",
            thumb.animate &&
              "transition-[transform,width,height] duration-normal ease-standard motion-reduce:transition-none",
          )}
          style={{
            width: thumb.width,
            height: thumb.height,
            transform: `translate(${thumb.left}px, ${thumb.top}px)`,
          }}
        />
      )}
      {children}
    </div>
  );
};

/* --------------------------------- Trigger -------------------------------- */

export type TabsTriggerProps = Omit<
  ComponentProps<"button">,
  "role" | "value" | "disabled"
> & {
  value: string;
  disabled?: boolean;
  description?: ReactNode;
};

const Trigger = ({
  value: tabValue,
  disabled = false,
  description,
  className,
  children,
  onClick,
  ...props
}: TabsTriggerProps) => {
  const { value, select, variant, fill, idFor } = useTabsContext("Trigger");
  const selected = value === tabValue;

  const variantClass =
    variant === "segmented"
      ? cn(
          "relative z-10 flex min-h-control-sm flex-col items-center justify-center rounded-md px-8 py-8 text-label-m text-secondary aria-selected:text-brand",
          focusRing,
        )
      : cn(
          "relative h-control-lg shrink-0 text-label-l text-tertiary hover:text-secondary aria-selected:text-primary",
          "after:absolute after:inset-x-12 after:bottom-0 after:rounded-full after:border-t-2 after:border-selected after:opacity-0 after:transition-opacity after:duration-normal aria-selected:after:opacity-100 motion-reduce:after:transition-none",
          fill ? "flex-1 px-4" : "px-16",
          focusRingInset,
        );

  return (
    <button
      type="button"
      role="tab"
      id={idFor("tab", tabValue)}
      aria-controls={idFor("panel", tabValue)}
      aria-selected={selected}
      aria-disabled={disabled || undefined}
      tabIndex={selected ? 0 : -1}
      data-value={tabValue}
      onClick={(event) => {
        select(tabValue);
        onClick?.(event);
      }}
      className={cn(
        "cursor-pointer whitespace-nowrap aria-disabled:text-disabled",
        variantClass,
        className,
      )}
      {...props}
    >
      <span>{children}</span>
      {description && variant === "segmented" && (
        <span className="text-caption">{description}</span>
      )}
    </button>
  );
};

/* --------------------------------- Content -------------------------------- */

export type TabsContentProps = Omit<ComponentProps<"div">, "role"> & {
  value: string;
};

const Content = ({
  value: tabValue,
  className,
  ...props
}: TabsContentProps) => {
  const { value, idFor } = useTabsContext("Content");
  const selected = value === tabValue;
  return (
    <div
      role="tabpanel"
      id={idFor("panel", tabValue)}
      aria-labelledby={idFor("tab", tabValue)}
      tabIndex={0}
      hidden={!selected}
      className={cn(focusRingInset, className)}
      {...props}
    />
  );
};

const Tabs = { Root, List, Trigger, Content };

export default Tabs;
