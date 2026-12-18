import { cn } from "@/shared/lib/utils";

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return <label className={cn("mb-2 block text-xs font-semibold text-muted tracking-tight", className)} {...props} />;
}
