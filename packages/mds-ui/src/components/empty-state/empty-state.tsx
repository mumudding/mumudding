import type { ComponentProps, ReactNode } from "react";

import { cn } from "../../lib/utils";

export type EmptyStateProps = Omit<ComponentProps<"div">, "title"> & {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  titleAs?: "h2" | "h3" | "h4" | "p";
};

const EmptyState = ({
  icon,
  title,
  description,
  action,
  titleAs: Title = "h3",
  className,
  ...props
}: EmptyStateProps) => {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-8 px-16 py-40 text-center",
        className,
      )}
      {...props}
    >
      {icon && (
        <span aria-hidden="true" className="text-tertiary [&_svg]:size-32">
          {icon}
        </span>
      )}
      <Title className="text-heading text-primary">{title}</Title>
      {description && (
        <p className="text-body-s text-secondary">{description}</p>
      )}
      {action && <div className="mt-8">{action}</div>}
    </div>
  );
};

export default EmptyState;
