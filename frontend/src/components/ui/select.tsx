import { forwardRef } from "react";
import { cn } from "@/shared/lib/utils";

const SELECT_ARROW =
  "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%238E99AD' stroke-width='1.6' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'></polyline></svg>";

const fieldBase =
  "flex h-9 w-full rounded-xl border border-line bg-raised px-2.5 text-sm text-ink placeholder:text-muted/60 outline-none transition-colors disabled:bg-panel disabled:text-mutedSoft disabled:border-line/50 disabled:cursor-not-allowed";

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
          "appearance-none bg-[url('" + SELECT_ARROW + "')] bg-right-2.5 center bg-[length:16px] focus:border-accent focus-visible:ring-1 focus-visible:ring-accent",
          className
        )}
        {...props}
      />
    );
  }
);
