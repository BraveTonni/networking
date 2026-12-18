import { cn } from "@/shared/lib/utils";

const base =
  "inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-medium transition-colors";

const variants: Record<string, string> = {
  default: "border-line/50 text-mutedSoft bg-raised",
  accent: "border border-accent/30 bg-accent/10 text-accent hover:bg-accent/20",
  danger: "border border-danger/30 bg-danger/10 text-danger hover:bg-danger/20",
  subtle: "text-mutedSoft bg-raised",
};

export function Badge({ className, variant = "default", ...props }: React.HTMLAttributes<HTMLSpanElement> & { variant?: string }) {
  return <span className={cn(base, variants[variant], className)} {...props} />;
}
