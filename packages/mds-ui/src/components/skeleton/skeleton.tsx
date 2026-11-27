import type { ComponentProps } from "react";

import { cn } from "../../lib/utils";

export type SkeletonShape = "bar" | "circle";

export type SkeletonProps = Omit<ComponentProps<"span">, "children"> & {
  shape?: SkeletonShape;
};

const Skeleton = ({ shape = "bar", className, ...props }: SkeletonProps) => {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "block animate-shimmer bg-muted motion-reduce:animate-none",
        shape === "circle" ? "rounded-full" : "rounded-sm",
        className,
      )}
      {...props}
    />
  );
};

export default Skeleton;
