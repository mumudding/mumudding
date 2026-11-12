import type { ComponentProps, Ref } from "react";

import { mergeRefs } from "../../lib/merge-refs";
import { Slot } from "../../lib/slot";
import { cn } from "../../lib/utils";

export type CardElement = "article" | "section" | "div";
export type CardElevation = 0 | 1;
export type CardPadding = "sm" | "md";

type CardOwnProps = {
  elevation?: CardElevation;
  padding?: CardPadding;
};

export type CardProps =
  | (CardOwnProps &
      Omit<ComponentProps<"div">, "ref"> & {
        as?: CardElement;
        asChild?: false;
        ref?: Ref<HTMLElement>;
      })
  | (CardOwnProps &
      Omit<ComponentProps<"div">, "ref"> & {
        as?: never;
        asChild: true;
        ref?: Ref<HTMLElement>;
      });

const paddingClass: Record<CardPadding, string> = {
  sm: "p-12",
  md: "p-16",
};

const Card = ({
  as = "div",
  asChild = false,
  elevation = 1,
  padding = "md",
  className,
  ref,
  ...props
}: CardProps) => {
  const classes = cn(
    "rounded-lg bg-elevated",
    elevation === 1 ? "shadow-elevation-1" : "shadow-none",
    paddingClass[padding],
    className,
  );

  if (asChild) {
    return <Slot ref={ref} className={classes} {...props} />;
  }

  const Component = as;
  return <Component ref={mergeRefs(ref)} className={classes} {...props} />;
};

export default Card;
