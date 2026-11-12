import {
  cloneElement,
  type HTMLAttributes,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type Ref,
} from "react";

import { mergeRefs } from "./merge-refs";
import { cn } from "./utils";

type SlotProps = HTMLAttributes<HTMLElement> & {
  children?: ReactNode;
  ref?: Ref<HTMLElement>;
};

type ChildProps = Record<string, unknown> & {
  className?: string;
  ref?: Ref<HTMLElement>;
};

export function Slot({ children, ref, className, ...slotProps }: SlotProps) {
  if (!isValidElement<ChildProps>(children)) {
    return null;
  }
  const child = children as ReactElement<ChildProps>;
  const childProps = child.props;

  const merged: ChildProps = { ...slotProps, ...childProps };
  for (const key of Object.keys(slotProps)) {
    const slotValue = (slotProps as Record<string, unknown>)[key];
    const childValue = childProps[key];
    if (
      /^on[A-Z]/.test(key) &&
      typeof slotValue === "function" &&
      typeof childValue === "function"
    ) {
      merged[key] = (...args: unknown[]) => {
        childValue(...args);
        slotValue(...args);
      };
    }
  }

  return cloneElement(child, {
    ...merged,
    className: cn(className, childProps.className),
    ref: mergeRefs(ref, childProps.ref),
  });
}
