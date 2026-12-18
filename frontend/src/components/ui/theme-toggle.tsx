"use client";

import { Button } from "@/components/ui/button";
import { useTheme } from "@/shared/lib/theme";

export function ThemeToggle() {
  const { theme, toggle, mounted } = useTheme();
  if (!mounted) {
    return null;
  }
  return (
    <Button
      size="icon"
      variant="ghost"
      onClick={toggle}
      title={theme === "dark" ? "Переключить на светлую тему" : "Переключить на темную тему"}
      aria-label={theme === "dark" ? "Светлая тема" : "Темная тема"}
    >
      <span className="material-icons text-[16px]">{theme === "dark" ? "light_mode" : "dark_mode"}</span>
    </Button>
  );
}
