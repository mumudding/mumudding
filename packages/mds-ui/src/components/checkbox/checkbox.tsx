import type { ChangeEvent, ComponentProps, ReactNode } from "react";

import { focusRing } from "../../lib/styles";
import { cn } from "../../lib/utils";

export type CheckboxProps = Omit<
  ComponentProps<"input">,
  "type" | "children" | "checked" | "defaultChecked"
> & {
  label: ReactNode;
  description?: ReactNode;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

const Checkbox = ({
  label,
  description,
  className,
  onChange,
  onCheckedChange,
  ...inputProps
}: CheckboxProps) => {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event);
    onCheckedChange?.(event.target.checked);
  };

  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-12 text-body-m text-primary",
        "has-disabled:cursor-not-allowed has-disabled:text-disabled",
        className,
      )}
    >
      <input
        type="checkbox"
        className={cn(
          "size-20 shrink-0 cursor-pointer accent-action-primary disabled:cursor-not-allowed",
          focusRing,
        )}
        onChange={handleChange}
        {...inputProps}
      />
      <span className="flex min-w-0 flex-col">
        <span>{label}</span>
        {description && (
          <span className="text-caption text-tertiary">{description}</span>
        )}
      </span>
    </label>
  );
};

export default Checkbox;
