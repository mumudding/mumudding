import { Checkbox, type CheckboxProps } from "@mds/ui";

import { cn } from "@/shared/utils/cn";

export type SelectItemProps = CheckboxProps;

/**
 * 건의하기의 선택 행: Checkbox를 테두리 있는 행으로 보인다.
 * 선택 시 bg.selected + border.selected, 키보드 포커스 시 행 전체에 포커스 링. label 전체가 터치 영역이다.
 */
const SelectItem = ({ className, ...props }: SelectItemProps) => {
  return (
    <Checkbox
      className={cn(
        "min-h-row rounded-lg border border-default bg-default px-16 py-12 transition-colors duration-fast ease-standard",
        "has-checked:border-selected has-checked:bg-selected",
        "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus has-focus-visible:outline-solid",
        className,
      )}
      {...props}
    />
  );
};

export default SelectItem;
