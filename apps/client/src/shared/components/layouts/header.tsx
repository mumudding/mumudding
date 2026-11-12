import type { ReactNode } from "react";

interface HeaderProps {
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  title: string;
}

const Header = ({ title, leftIcon, rightIcon }: HeaderProps) => {
  return (
    <header>
      {leftIcon && <div>{leftIcon}</div>}
      <h1>{title}</h1>
      {rightIcon && <div>{rightIcon}</div>}
    </header>
  );
};

export default Header;
