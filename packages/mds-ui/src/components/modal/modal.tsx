import {
  type ComponentProps,
  createContext,
  type KeyboardEvent,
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

type Phase = "entering" | "open" | "exiting";

interface ModalContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  present: boolean;
  phase: Phase;
  finishExit: () => void;
  dismissOnOverlay: boolean;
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
  dismissOnOverlay?: boolean;
  children: ReactNode;
}

const Root = ({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  dismissOnOverlay = false,
  children,
}: ModalRootProps) => {
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  });
  const [present, setPresent] = useState(open);
  const [entered, setEntered] = useState(false);
  const id = useId();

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

  return (
    <ModalContext
      value={{
        open,
        setOpen,
        present,
        phase,
        finishExit: () => {
          setPresent(false);
          setEntered(false);
        },
        dismissOnOverlay,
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

/* --------------------------------- Portal --------------------------------- */

export interface ModalPortalProps {
  children: ReactNode;
  container?: HTMLElement;
}

const Portal = ({ children, container }: ModalPortalProps) => {
  const { present } = useModalContext("Portal");
  if (!present) {
    return null;
  }
  return createPortal(<div>{children}</div>, container ?? document.body);
};

/* --------------------------------- Overlay -------------------------------- */

export type ModalOverlayProps = Omit<ComponentProps<"div">, "children">;

const Overlay = ({ className, onMouseDown, ...props }: ModalOverlayProps) => {
  const { phase, dismissOnOverlay, setOpen } = useModalContext("Overlay");
  return (
    <div
      aria-hidden="true"
      data-state={phase}
      onMouseDown={(event) => {
        onMouseDown?.(event);
        const dismiss = dismissOnOverlay && !event.defaultPrevented;
        event.preventDefault();
        if (dismiss) {
          setOpen(false);
        }
      }}
      className={cn(
        "fixed inset-0 z-overlay bg-overlay transition-opacity duration-normal ease-enter",
        "data-[state=entering]:opacity-0 data-[state=exiting]:opacity-0 data-[state=exiting]:duration-fast data-[state=exiting]:ease-exit",
        className,
      )}
      {...props}
    />
  );
};

/* --------------------------------- Content -------------------------------- */

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export type ModalContentProps = Omit<ComponentProps<"div">, "role"> & {
  role?: "alertdialog" | "dialog";
  size?: "sm" | "md";
  initialFocus?: RefObject<HTMLElement | null>;
};

function findBodyChild(element: HTMLElement | null) {
  let node = element;
  while (node && node.parentElement !== document.body) {
    node = node.parentElement;
  }
  return node;
}

const Content = ({
  role = "alertdialog",
  size = "md",
  initialFocus,
  className,
  children,
  onKeyDown,
  onTransitionEnd,
  ...props
}: ModalContentProps) => {
  const { open, setOpen, phase, finishExit, titleId, descriptionId } =
    useModalContext("Content");
  const surfaceRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(() => setOpen(false));
  useLayoutEffect(() => {
    closeRef.current = () => setOpen(false);
  });

  useLayoutEffect(() => {
    if (open) {
      return;
    }
    const surface = surfaceRef.current;
    const duration = surface
      ? parseFloat(getComputedStyle(surface).transitionDuration)
      : 0;
    if (!duration) {
      finishExit();
    }
  }, [open, finishExit]);

  useLayoutEffect(() => {
    const returnFocus = document.activeElement as HTMLElement | null;

    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";

    const portal = findBodyChild(surfaceRef.current);
    const siblings = Array.from(document.body.children).filter(
      (el): el is HTMLElement =>
        el instanceof HTMLElement && el !== portal && !el.inert,
    );
    siblings.forEach((el) => (el.inert = true));

    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) {
        event.preventDefault();
        closeRef.current();
      }
    };
    document.addEventListener("keydown", handleEscape);

    const surface = surfaceRef.current;
    const target =
      initialFocus?.current ??
      surface?.querySelector<HTMLElement>(FOCUSABLE) ??
      surface;
    target?.focus();

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = overflow;
      siblings.forEach((el) => (el.inert = false));
      if (returnFocus && document.contains(returnFocus)) {
        returnFocus.focus();
      }
    };
  }, [initialFocus]);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) {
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

  return (
    <div className="pointer-events-none fixed inset-0 z-modal grid place-items-center px-16">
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
          onTransitionEnd?.(event);
          if (event.target === event.currentTarget && !open) {
            finishExit();
          }
        }}
        className={cn(
          "pointer-events-auto w-full rounded-xl bg-elevated p-24 shadow-elevation-3 outline-none",
          "transition duration-normal ease-enter data-[state=entering]:scale-96 data-[state=entering]:opacity-0 data-[state=exiting]:opacity-0 data-[state=exiting]:duration-fast data-[state=exiting]:ease-exit motion-reduce:data-[state=entering]:scale-100",
          size === "sm" ? "max-w-xs" : "max-w-sm",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </div>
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
      className={cn("text-body-l text-secondary", className)}
      {...props}
    />
  );
};

const Modal = {
  Root,
  Trigger,
  Portal,
  Overlay,
  Content,
  Title,
  Description,
  Close,
};

export default Modal;
