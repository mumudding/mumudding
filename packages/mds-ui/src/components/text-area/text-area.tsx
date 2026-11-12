import {
  type ChangeEvent,
  type ComponentProps,
  type ReactNode,
  useId,
  useState,
} from "react";

import { cn } from "../../lib/utils";

export type TextAreaProps = Omit<ComponentProps<"textarea">, "children"> & {
  label: ReactNode;
  hideLabel?: boolean;
  description?: ReactNode;
  error?: ReactNode;
  formatCount?: (length: number, maxLength: number) => ReactNode;
};

const defaultFormatCount = (length: number, maxLength: number) =>
  `${length} / ${maxLength}`;

const TextArea = ({
  label,
  hideLabel = false,
  description,
  error,
  formatCount = defaultFormatCount,
  id,
  className,
  value,
  defaultValue,
  maxLength,
  onChange,
  "aria-describedby": describedBy,
  ...props
}: TextAreaProps) => {
  const autoId = useId();
  const inputId = id ?? `${autoId}-input`;
  const descriptionId = `${autoId}-description`;
  const errorId = `${autoId}-error`;
  const countId = `${autoId}-count`;

  const [innerLength, setInnerLength] = useState(
    () => String(defaultValue ?? "").length,
  );
  const length = value !== undefined ? String(value).length : innerLength;

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    if (value === undefined) {
      setInnerLength(event.target.value.length);
    }
    onChange?.(event);
  };

  const describedByIds =
    [
      describedBy,
      description ? descriptionId : null,
      error ? errorId : null,
      maxLength !== undefined ? countId : null,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div className={cn("flex flex-col gap-8", className)}>
      <label
        htmlFor={inputId}
        className={cn("text-label-m text-primary", hideLabel && "sr-only")}
      >
        {label}
      </label>
      {description && (
        <p id={descriptionId} className="text-caption text-tertiary">
          {description}
        </p>
      )}
      <textarea
        id={inputId}
        value={value}
        defaultValue={defaultValue}
        maxLength={maxLength}
        onChange={handleChange}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedByIds}
        className={cn(
          "block w-full resize-y rounded-md border border-strong bg-default p-12 text-body-m text-primary placeholder:text-tertiary",
          "focus-visible:border-focus focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus focus-visible:outline-solid",
          "aria-invalid:border-status-danger disabled:cursor-not-allowed disabled:text-disabled",
        )}
        {...props}
      />
      {(error || maxLength !== undefined) && (
        <div className="flex items-start justify-between gap-8">
          {error ? (
            <p id={errorId} className="text-label-m text-status-danger">
              {error}
            </p>
          ) : (
            <span />
          )}
          {maxLength !== undefined && (
            <span
              id={countId}
              className="shrink-0 text-caption text-tertiary tabular-nums"
            >
              {formatCount(length, maxLength)}
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default TextArea;
