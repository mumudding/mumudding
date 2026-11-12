import type { ComponentProps, ReactNode } from "react";

import { cn } from "../../lib/utils";

export type BadgeTone = "success" | "info" | "danger" | "neutral" | "highlight";
export type BadgeVariant = "subtle" | "solid" | "outline";
export type BadgeSize = "sm" | "md";

type BaseProps = Omit<ComponentProps<"span">, "children"> & {
  children: ReactNode;
  size?: BadgeSize;
};

type SolidProps = {
  variant: "solid";
  tone?: "success" | "info" | "danger" | "highlight";
  dot?: never;
  icon?: ReactNode;
};

type LeadingProps =
  { dot?: false; icon?: ReactNode } | { dot: true; icon?: never };

type SoftProps = {
  variant?: "subtle" | "outline";
  tone?: "success" | "info" | "danger" | "neutral";
} & LeadingProps;

export type BadgeProps = BaseProps & (SolidProps | SoftProps);

const subtleClass = {
  success: "bg-status-success text-status-success",
  info: "bg-status-info text-status-info",
  danger: "bg-status-danger text-status-danger",
  neutral: "bg-muted text-secondary",
} as const;

const solidClass = {
  success: "bg-status-success-emphasis text-inverse",
  info: "bg-status-info-emphasis text-inverse",
  danger: "bg-status-danger-emphasis text-inverse",
  highlight: "bg-highlight-strong text-inverse",
} as const;

const outlineClass = {
  success: "border-status-success text-status-success",
  info: "border-status-info text-status-info",
  danger: "border-status-danger text-status-danger",
  neutral: "border-default text-secondary",
} as const;

const dotClass = {
  success: "border-status-success",
  info: "border-status-info",
  danger: "border-status-danger",
  neutral: "border-default",
} as const;

const sizeClass: Record<BadgeSize, string> = {
  sm: "h-20 px-8 text-label-s [&_svg]:size-12",
  md: "px-12 py-4 text-label-m [&_svg]:size-16",
};

const Badge = (props: BadgeProps) => {
  const {
    size = "sm",
    className,
    children,
    variant = "subtle",
    tone,
    dot,
    icon,
    ...rest
  } = props;

  let toneClass: string;
  let dotColor: string | undefined;
  if (variant === "solid") {
    const t = (tone ?? "success") as keyof typeof solidClass;
    toneClass = solidClass[t];
  } else {
    const t = (tone ?? "neutral") as keyof typeof subtleClass;
    toneClass = variant === "outline" ? outlineClass[t] : subtleClass[t];
    dotColor = dot ? dotClass[t] : undefined;
  }

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-4 rounded-md border border-transparent whitespace-nowrap",
        sizeClass[size],
        toneClass,
        className,
      )}
      {...rest}
    >
      {dotColor && (
        <span
          aria-hidden="true"
          className={cn("shrink-0 rounded-full border-3", dotColor)}
        />
      )}
      {icon && (
        <span aria-hidden="true" className="inline-flex">
          {icon}
        </span>
      )}
      {children}
    </span>
  );
};

export default Badge;
