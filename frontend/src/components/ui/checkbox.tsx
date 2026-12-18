import { forwardRef } from "react";
import { cn } from "@/shared/lib/utils";

export const Checkbox = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { onCheckedChange?: (checked: boolean) => void }>(
  function Checkbox({ className, onCheckedChange, ...props }, ref) {
    return (
      <span className={cn("inline-flex items-center gap-2 cursor-pointer select-none", className)}>
        <span
          className="relative shrink-0 h-4 w-4 rounded border border-line transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-accent peer-checked:bg-accent peer-checked:border-accent"
        >
          <input
            ref={ref}
            type="checkbox"
            className="sr-only peer"
            onChange={(e) => {
              onCheckedChange?.(e.currentTarget.checked);
            }}
            {...props}
          />
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-0 peer-checked:opacity-100">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="20 6 9 17 4 12"></polyline>
            </svg>
          </span>
        </span>
      </span>
    );
  }
);
