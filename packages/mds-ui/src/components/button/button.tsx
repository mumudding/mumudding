import type { ButtonHTMLAttributes, ReactNode } from "react";

type variantType = "primary" | "secondary";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: variantType;
}

const Button = ({ children, variant: _variant, ...props }: ButtonProps) => {
  return <button {...props}>{children}</button>;
};

export default Button;
