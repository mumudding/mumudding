import {
  type ComponentProps,
  createContext,
  type ReactNode,
  useContext,
  useId,
} from "react";

import { ChevronDownIcon } from "../../lib/icons";
import { focusRingInset } from "../../lib/styles";
import { useControllableState } from "../../lib/use-controllable-state";
import { cn } from "../../lib/utils";

interface AccordionContextValue {
  isOpen: (value: string) => boolean;
  toggle: (value: string) => void;
}

interface ItemContextValue {
  open: boolean;
  triggerId: string;
  contentId: string;
  toggle: () => void;
}

const AccordionContext = createContext<AccordionContextValue | null>(null);
const ItemContext = createContext<ItemContextValue | null>(null);

function useAccordionContext(part: string) {
  const context = useContext(AccordionContext);
  if (!context) {
    throw new Error(`Accordion.${part} must be used within Accordion.Root`);
  }
  return context;
}

function useItemContext(part: string) {
  const context = useContext(ItemContext);
  if (!context) {
    throw new Error(`Accordion.${part} must be used within Accordion.Item`);
  }
  return context;
}

/* ---------------------------------- Root --------------------------------- */

type SingleProps = {
  type: "single";
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  collapsible?: boolean;
};

type MultipleProps = {
  type: "multiple";
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  collapsible?: never;
};

export type AccordionRootProps = Omit<
  ComponentProps<"div">,
  "defaultValue" | "onChange"
> &
  (SingleProps | MultipleProps);

const SingleRoot = ({
  type: _type,
  value,
  defaultValue = null,
  onValueChange,
  collapsible = false,
  children,
  ...props
}: Omit<ComponentProps<"div">, "defaultValue"> & SingleProps) => {
  const [open, setOpen] = useControllableState<string | null>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const context: AccordionContextValue = {
    isOpen: (item) => open === item,
    toggle: (item) => {
      if (open === item) {
        if (collapsible) {
          setOpen(null);
        }
      } else {
        setOpen(item);
      }
    },
  };
  return (
    <AccordionContext value={context}>
      <div {...props}>{children}</div>
    </AccordionContext>
  );
};

const MultipleRoot = ({
  type: _type,
  value,
  defaultValue = [],
  onValueChange,
  children,
  ...props
}: Omit<ComponentProps<"div">, "defaultValue"> & MultipleProps) => {
  const [open, setOpen] = useControllableState<string[]>({
    value,
    defaultValue,
    onChange: onValueChange,
  });
  const context: AccordionContextValue = {
    isOpen: (item) => open.includes(item),
    toggle: (item) =>
      setOpen(
        open.includes(item) ? open.filter((v) => v !== item) : [...open, item],
      ),
  };
  return (
    <AccordionContext value={context}>
      <div {...props}>{children}</div>
    </AccordionContext>
  );
};

const Root = ({ className, ...props }: AccordionRootProps) => {
  const classes = cn("flex flex-col gap-12", className);
  return props.type === "multiple" ? (
    <MultipleRoot className={classes} {...props} />
  ) : (
    <SingleRoot className={classes} {...props} />
  );
};

/* ---------------------------------- Item --------------------------------- */

export type AccordionItemProps = ComponentProps<"div"> & { value: string };

const Item = ({ value, className, ...props }: AccordionItemProps) => {
  const { isOpen, toggle } = useAccordionContext("Item");
  const id = useId();
  const open = isOpen(value);
  return (
    <ItemContext
      value={{
        open,
        triggerId: `${id}-trigger`,
        contentId: `${id}-content`,
        toggle: () => toggle(value),
      }}
    >
      <div
        data-state={open ? "open" : "closed"}
        className={cn(
          "overflow-hidden rounded-lg bg-elevated shadow-elevation-1",
          className,
        )}
        {...props}
      />
    </ItemContext>
  );
};

/* --------------------------------- Trigger -------------------------------- */

export type AccordionTriggerProps = Omit<
  ComponentProps<"button">,
  "type" | "aria-expanded" | "aria-controls"
> & {
  meta?: ReactNode;
  headingLevel?: 2 | 3 | 4;
};

const Trigger = ({
  meta,
  headingLevel = 3,
  className,
  children,
  onClick,
  ...props
}: AccordionTriggerProps) => {
  const { open, triggerId, contentId, toggle } = useItemContext("Trigger");
  const Heading = `h${headingLevel}` as const;
  return (
    <Heading className="flex">
      <button
        type="button"
        id={triggerId}
        aria-expanded={open}
        aria-controls={contentId}
        onClick={(event) => {
          toggle();
          onClick?.(event);
        }}
        className={cn(
          "flex min-h-row-lg w-full cursor-pointer items-center gap-8 px-16 py-8 text-left text-heading text-primary",
          focusRingInset,
          className,
        )}
        {...props}
      >
        <span className="min-w-0 flex-1">{children}</span>
        {meta}
        <ChevronDownIcon
          className={cn(
            "size-20 text-secondary transition-transform duration-normal ease-standard motion-reduce:transition-none",
            open && "rotate-180",
          )}
        />
      </button>
    </Heading>
  );
};

/* --------------------------------- Content -------------------------------- */

export type AccordionContentProps = Omit<ComponentProps<"div">, "role">;

const Content = ({ className, ...props }: AccordionContentProps) => {
  const { open, triggerId, contentId } = useItemContext("Content");
  return (
    <div
      data-state={open ? "open" : "closed"}
      className={cn(
        "grid transition-[grid-template-rows] duration-normal ease-standard motion-reduce:transition-none",
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
      )}
    >
      <div
        role="region"
        id={contentId}
        aria-labelledby={triggerId}
        inert={!open}
        className="min-h-0 overflow-hidden"
      >
        <div className={cn("px-16 pb-16", className)} {...props} />
      </div>
    </div>
  );
};

const Accordion = { Root, Item, Trigger, Content };

export default Accordion;
