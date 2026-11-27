import type { ComponentProps, MouseEvent, ReactNode } from "react";

import { SpinnerIcon } from "../../lib/icons";
import { Slot } from "../../lib/slot";
import { focusRing, pressScale } from "../../lib/styles";
import { cn } from "../../lib/utils";

export type ButtonVariant =
  "primary" | "secondary" | "ghost" | "neutral" | "danger" | "link";
export type ButtonSize = "sm" | "md" | "touch" | "lg";

export type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  loading?: boolean;
  asChild?: boolean;
};

const variantClass: Record<ButtonVariant, string> = {
  primary:
    "bg-action-primary text-action-primary hover:bg-action-primary-hover active:bg-action-primary-pressed disabled:bg-action-primary-disabled disabled:text-action-disabled",
  secondary:
    "border-action-secondary bg-action-secondary text-action-secondary hover:bg-action-secondary-hover active:bg-action-secondary-pressed disabled:bg-action-secondary disabled:text-action-disabled",
  ghost:
    "bg-action-ghost text-action-ghost hover:bg-action-ghost-hover active:bg-action-ghost-pressed disabled:bg-action-ghost disabled:text-action-disabled",
  neutral:
    "bg-action-neutral text-action-neutral hover:bg-action-neutral-hover active:bg-action-neutral-pressed disabled:bg-action-primary-disabled disabled:text-action-disabled",
  danger:
    "bg-action-danger text-action-danger hover:bg-action-danger-hover active:bg-action-danger-pressed disabled:bg-action-primary-disabled disabled:text-action-disabled",
  link: "bg-transparent text-link hover:bg-action-ghost-hover active:bg-action-ghost-pressed disabled:text-action-disabled",
};

const sizeClass: Record<ButtonSize, string> = {
  sm: "h-32 rounded-md px-12 text-label-m after:-inset-y-8 [&_svg]:size-16",
  md: "h-40 rounded-lg px-16 text-label-m after:-inset-y-2 [&_svg]:size-20",
  touch: "h-control-md rounded-lg px-16 text-label-m [&_svg]:size-20",
  lg: "h-control-lg rounded-lg px-20 text-label-l [&_svg]:size-20",
};

const gapClass: Record<ButtonSize, string> = {
  sm: "gap-4",
  md: "gap-8",
  touch: "gap-8",
  lg: "gap-8",
};

const Button = ({
  variant = "primary",
  size = "md",
  fullWidth = false,
  leadingIcon,
  trailingIcon,
  loading = false,
  asChild = false,
  className,
  children,
  onClick,
  ...props
}: ButtonProps) => {
  const classes = cn(
    "relative inline-flex shrink-0 cursor-pointer items-center justify-center border border-transparent whitespace-nowrap select-none",
    "after:absolute after:inset-x-0 disabled:cursor-not-allowed disabled:active:scale-100 aria-busy:cursor-progress",
    pressScale,
    focusRing,
    variantClass[variant],
    sizeClass[size],
    asChild && gapClass[size],
    fullWidth && "w-full",
    className,
  );

  if (asChild) {
    return (
      <Slot className={classes} {...props}>
        {children}
      </Slot>
    );
  }

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (loading) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <button
      className={classes}
      aria-busy={loading || undefined}
      onClick={handleClick}
      {...props}
    >
      <span
        className={cn(
          "inline-flex items-center",
          gapClass[size],
          loading && "invisible",
        )}
      >
        {leadingIcon}
        {children}
        {trailingIcon}
      </span>
      {loading && (
        <span className="absolute inset-0 grid place-items-center">
          <SpinnerIcon />
        </span>
      )}
    </button>
  );
};

export default Button;
