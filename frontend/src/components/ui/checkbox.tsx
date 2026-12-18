import { forwardRef } from "react";
import { cn } from "@/shared/lib/utils";

export const Checkbox = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { onCheckedChange?: (checked: boolean) => void }>(
  function Checkbox({ className, onCheckedChange, ...props }, ref) {
    return (
      <input
        ref={ref}
        type="checkbox"
        onChange={(e) => {
          onCheckedChange?.(e.currentTarget.checked);
        }}
        className={cn("h-4 w-4 shrink-0 cursor-pointer rounded border-line accent-accent", className)}
        {...props}
      />
    );
  }
);
