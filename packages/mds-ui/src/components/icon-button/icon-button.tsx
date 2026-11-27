import type { ComponentProps, ReactNode } from "react";

import { Slot } from "../../lib/slot";
import { focusRing, pressScale } from "../../lib/styles";
import { cn } from "../../lib/utils";

export type IconButtonVariant = "default" | "filled" | "ghost";
export type IconButtonSize = "sm" | "md" | "lg";

export type IconButtonProps = Omit<
  ComponentProps<"button">,
  "aria-label" | "children"
> & {
  "aria-label": string;
  children: ReactNode;
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  pressed?: boolean;
  asChild?: boolean;
};

const variantClass: Record<IconButtonVariant, string> = {
  default:
    "bg-action-neutral text-action-neutral hover:bg-action-neutral-hover active:bg-action-neutral-pressed disabled:bg-action-primary-disabled aria-pressed:text-link",
  filled:
    "bg-action-primary text-action-primary hover:bg-action-primary-hover active:bg-action-primary-pressed disabled:bg-action-primary-disabled",
  ghost:
    "bg-action-ghost text-secondary hover:bg-action-ghost-hover active:bg-action-ghost-pressed disabled:bg-action-ghost aria-pressed:text-link",
};

const sizeClass: Record<IconButtonSize, string> = {
  sm: "size-32 after:-inset-8 [&_svg]:size-20",
  md: "size-40 after:-inset-2 [&_svg]:size-20",
  lg: "p-12 [&_svg]:size-24",
};

const IconButton = ({
  variant = "default",
  size = "md",
  pressed,
  asChild = false,
  className,
  children,
  ...props
}: IconButtonProps) => {
  const classes = cn(
    "relative inline-grid shrink-0 cursor-pointer place-items-center rounded-full after:absolute",
    "disabled:cursor-not-allowed disabled:text-action-disabled disabled:active:scale-100",
    pressScale,
    focusRing,
    variantClass[variant],
    sizeClass[size],
    className,
  );

  if (asChild) {
    return (
      <Slot className={classes} {...props}>
        {children}
      </Slot>
    );
  }

  return (
    <button aria-pressed={pressed} className={classes} {...props}>
      {children}
    </button>
  );
};

export default IconButton;
