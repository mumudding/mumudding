import type { ChangeEvent, ComponentProps, ReactNode } from "react";

import { focusRing } from "../../lib/styles";
import { cn } from "../../lib/utils";

export type CheckboxAppearance = "default" | "card";

export type CheckboxProps = Omit<
  ComponentProps<"input">,
  "type" | "children" | "checked" | "defaultChecked"
> & {
  label: ReactNode;
  description?: ReactNode;
  appearance?: CheckboxAppearance;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
};

const Checkbox = ({
  label,
  description,
  appearance = "default",
  className,
  onChange,
  onCheckedChange,
  ...inputProps
}: CheckboxProps) => {
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onChange?.(event);
    onCheckedChange?.(event.target.checked);
  };

  const isCard = appearance === "card";

  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-12 text-body-m text-primary",
        "has-disabled:cursor-not-allowed has-disabled:text-disabled",
        isCard &&
          "rounded-lg border border-default bg-default px-16 py-12 transition-colors duration-fast ease-standard has-checked:border-selected has-checked:bg-selected has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus has-focus-visible:outline-solid",
        className,
      )}
    >
      <input
        type="checkbox"
        className={cn(
          "size-20 shrink-0 cursor-pointer accent-action-primary disabled:cursor-not-allowed",
          !isCard && focusRing,
          isCard && "outline-none",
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
