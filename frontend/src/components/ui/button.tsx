import { forwardRef } from "react";
import { cn } from "@/shared/lib/utils";

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "outline";
type ButtonSize = "sm" | "md" | "lg" | "icon";

const base =
  "inline-flex items-center justify-center gap-1.5 rounded-xl border border-transparent bg-transparent px-4 py-2 text-sm font-medium text-ink transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent focus-visible:ring-offset-1 focus-visible:ring-offset-base disabled:pointer-events-none disabled:opacity-50 disabled:hover:bg-transparent disabled:active:bg-transparent";

const variants: Record<ButtonVariant, string> = {
  primary: "bg-accent text-white hover:bg-accent-hover active:bg-accent-dim focus-visible:ring-accent",
  secondary: "bg-raised text-ink hover:bg-line active:bg-line/80 focus-visible:ring-accent",
  ghost: "hover:bg-raised hover:text-ink active:bg-raised/80 focus-visible:ring-accent",
  danger: "bg-danger/10 text-danger border border-danger/20 hover:bg-danger/20 active:bg-danger/30 focus-visible:ring-danger",
  outline: "border border-line text-ink hover:bg-raised hover:text-ink active:bg-raised/80 focus-visible:ring-accent",
};

const sizes: Record<ButtonSize, string> = {
  sm: "h-8 px-2.5 text-xs",
  md: "h-9 px-4 text-sm",
  lg: "h-10 px-6 text-sm",
  icon: "h-9 w-9 rounded-xl",
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "secondary", size = "md", type = "button", ...props },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(base, variants[variant], sizes[size], className)}
      {...props}
    />
  );
});
