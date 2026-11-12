import { useCallback, useState } from "react";

interface UseControllableStateParams<T> {
  value: T | undefined;
  defaultValue: T;
  onChange?: (value: T) => void;
}

/**
 * 제어·비제어를 함께 지원하는 상태.
 * value가 주어지면 그 값을 그대로 쓰고, 없으면 내부 상태를 쓴다. 변경은 항상 onChange로 알린다.
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: UseControllableStateParams<T>) {
  const [inner, setInner] = useState(defaultValue);
  const isControlled = value !== undefined;
  const current = isControlled ? value : inner;

  const setValue = useCallback(
    (next: T) => {
      if (!isControlled) {
        setInner(next);
      }
      onChange?.(next);
    },
    [isControlled, onChange],
  );

  return [current, setValue] as const;
}
