import { forwardRef } from "react";
import { cn } from "@/shared/lib/utils";

const fieldBase =
  "flex h-9 w-full rounded-xl border border-line bg-raised px-3 text-sm text-ink placeholder:text-muted/60 outline-none transition-colors disabled:bg-panel disabled:text-mutedSoft disabled:border-line/50 disabled:cursor-not-allowed";

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
    return (
      <input
        ref={ref}
        className={cn(
          fieldBase,
          "focus:border-accent focus-visible:ring-1 focus-visible:ring-accent",
          className
        )}
        {...props}
      />
    );
  }
);
