import { forwardRef } from "react";
import { cn } from "@/shared/lib/utils";

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
    return (
      <input
        ref={ref}
        className={cn(
          "h-9 w-full rounded-lg border border-line bg-raised px-3 text-sm text-ink placeholder:text-muted/60 outline-none focus:border-accent",
          className
        )}
        {...props}
      />
    );
  }
);
