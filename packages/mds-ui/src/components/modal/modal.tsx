import {
  type ComponentProps,
  createContext,
  type KeyboardEvent,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

import { Slot } from "../../lib/slot";
import { useControllableState } from "../../lib/use-controllable-state";
import { cn } from "../../lib/utils";

interface ModalContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  titleId: string;
  descriptionId: string;
}

const ModalContext = createContext<ModalContextValue | null>(null);

function useModalContext(part: string) {
  const context = useContext(ModalContext);
  if (!context) {
    throw new Error(`Modal.${part} must be used within Modal.Root`);
  }
  return context;
}

/* ---------------------------------- Root --------------------------------- */

export interface ModalRootProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
}

const Root = ({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  children,
}: ModalRootProps) => {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const id = useId();
  return (
    <ModalContext
      value={{
        open,
        setOpen,
        titleId: `${id}-title`,
        descriptionId: `${id}-description`,
      }}
    >
      {children}
    </ModalContext>
  );
};

/* ------------------------------ Trigger / Close ---------------------------- */

type SlotChildProps = { children: ReactElement };

const Trigger = ({ children }: SlotChildProps) => {
  const { setOpen } = useModalContext("Trigger");
  return <Slot onClick={() => setOpen(true)}>{children}</Slot>;
};

const Close = ({ children }: SlotChildProps) => {
  const { setOpen } = useModalContext("Close");
  return <Slot onClick={() => setOpen(false)}>{children}</Slot>;
};

/* --------------------------------- Content -------------------------------- */

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

type Phase = "entering" | "open" | "exiting";

export type ModalContentProps = Omit<ComponentProps<"div">, "role"> & {
  role?: "alertdialog" | "dialog";
  size?: "sm" | "md";
  dismissOnOverlay?: boolean;
  initialFocus?: RefObject<HTMLElement | null>;
};

const Content = ({
  role = "alertdialog",
  size = "md",
  dismissOnOverlay = false,
  initialFocus,
  className,
  children,
  onKeyDown,
  ...props
}: ModalContentProps) => {
  const { open, setOpen, titleId, descriptionId } = useModalContext("Content");
  const [present, setPresent] = useState(open);
  const [entered, setEntered] = useState(false);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);

  if (open && !present) {
    setPresent(true);
  }
  const phase: Phase = !open ? "exiting" : entered ? "open" : "entering";

  useEffect(() => {
    if (!open) {
      return;
    }
    const frame = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(frame);
  }, [open]);

  useLayoutEffect(() => {
    if (open || !present) {
      return;
    }
    const surface = surfaceRef.current;
    const duration = surface
      ? parseFloat(getComputedStyle(surface).transitionDuration)
      : 0;
    if (!duration) {
      setPresent(false);
      setEntered(false);
    }
  }, [open, present]);

  const handleTransitionEnd = () => {
    if (!open) {
      setPresent(false);
      setEntered(false);
    }
  };

  useLayoutEffect(() => {
    if (!present) {
      return;
    }
    const returnFocus = document.activeElement as HTMLElement | null;

    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    // 포털 컨테이너(body의 직계 자식)만 남기고 나머지 body 자식을 inert로 만든다.
    const portal = portalRef.current;
    const siblings = Array.from(document.body.children).filter(
      (el): el is HTMLElement =>
        el instanceof HTMLElement && el !== portal && !el.inert,
    );
    siblings.forEach((el) => (el.inert = true));

    const surface = surfaceRef.current;
    const target =
      initialFocus?.current ??
      surface?.querySelector<HTMLElement>(FOCUSABLE) ??
      surface;
    target?.focus();

    return () => {
      document.body.style.overflow = overflow;
      siblings.forEach((el) => (el.inert = false));
      if (returnFocus && document.contains(returnFocus)) {
        returnFocus.focus();
      }
    };
  }, [present, initialFocus]);

  const close = () => setOpen(false);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) {
      return;
    }
    if (event.key === "Escape") {
      event.stopPropagation();
      close();
      return;
    }
    if (event.key !== "Tab") {
      return;
    }
    const focusables = Array.from(
      surfaceRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [],
    );
    if (focusables.length === 0) {
      event.preventDefault();
      return;
    }
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  };

  const handleOverlayMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    if (dismissOnOverlay && event.target === event.currentTarget) {
      close();
    }
  };

  if (!present) {
    return null;
  }

  return createPortal(
    <div ref={portalRef}>
      <div
        aria-hidden="true"
        data-state={phase}
        className="fixed inset-0 z-overlay bg-overlay transition-opacity duration-normal ease-enter data-[state=entering]:opacity-0 data-[state=exiting]:opacity-0 data-[state=exiting]:duration-fast data-[state=exiting]:ease-exit"
      />
      <div
        className="fixed inset-0 z-modal grid place-items-center px-16"
        onMouseDown={handleOverlayMouseDown}
      >
        <div
          ref={surfaceRef}
          role={role}
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={descriptionId}
          tabIndex={-1}
          data-state={phase}
          onKeyDown={handleKeyDown}
          onTransitionEnd={(event) => {
            if (event.target === event.currentTarget) {
              handleTransitionEnd();
            }
          }}
          className={cn(
            "w-full rounded-xl bg-elevated p-24 shadow-elevation-3 outline-none",
            "transition duration-normal ease-enter data-[state=entering]:scale-96 data-[state=entering]:opacity-0 data-[state=exiting]:opacity-0 data-[state=exiting]:duration-fast data-[state=exiting]:ease-exit motion-reduce:data-[state=entering]:scale-100",
            size === "sm" ? "max-w-xs" : "max-w-sm",
            className,
          )}
          {...props}
        >
          {children}
        </div>
      </div>
    </div>,
    document.body,
  );
};

/* ------------------------------ Title / Description ------------------------ */

const Title = ({ className, ...props }: ComponentProps<"h2">) => {
  const { titleId } = useModalContext("Title");
  return (
    <h2
      id={titleId}
      className={cn("text-title-m text-primary", className)}
      {...props}
    />
  );
};

const Description = ({ className, ...props }: ComponentProps<"p">) => {
  const { descriptionId } = useModalContext("Description");
  return (
    <p
      id={descriptionId}
      className={cn("mt-8 text-body-l text-secondary", className)}
      {...props}
    />
  );
};

/* --------------------------------- Actions -------------------------------- */

export type ModalActionsProps = Omit<ComponentProps<"div">, "children"> & {
  children: ReactElement | [ReactElement, ReactElement];
};

const Actions = ({ className, children, ...props }: ModalActionsProps) => {
  return (
    <div className={cn("mt-24 flex gap-8 *:flex-1", className)} {...props}>
      {children}
    </div>
  );
};

const Modal = { Root, Trigger, Close, Content, Title, Description, Actions };

export default Modal;
