import type { ReactNode } from "react";

interface HeaderProps {
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  title: string;
}

const Header = ({ title, leftIcon, rightIcon }: HeaderProps) => {
  return (
    <header className="flex items-center gap-8 px-16 pt-16 pb-8 md:px-24">
      {leftIcon && <div className="-ml-8 flex">{leftIcon}</div>}
      <h1 className="min-w-0 flex-1 text-title-m text-primary md:text-display">
        {title}
      </h1>
      {rightIcon && <div className="flex">{rightIcon}</div>}
    </header>
  );
};

export default Header;
