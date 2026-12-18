import { forwardRef } from "react";
import { cn } from "@/shared/lib/utils";

export const Select = forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement> & { onValueChange?: (value: string) => void }>(
  function Select({ className, onValueChange, ...props }, ref) {
    return (
      <select
        ref={ref}
        onChange={(e) => {
          onValueChange?.(e.currentTarget.value);
        }}
        className={cn(
          "h-9 w-full rounded-lg border border-line bg-raised px-2.5 text-sm text-ink outline-none focus:border-accent",
          className
        )}
        {...props}
      />
    );
  }
);
