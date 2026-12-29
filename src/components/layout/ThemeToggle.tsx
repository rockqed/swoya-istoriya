"use client";

import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export function ThemeToggle({ className }: { className?: string }) {
  function toggleTheme() {
    const root = document.documentElement;
    const nextDark = !root.classList.contains("dark");
    root.classList.toggle("dark", nextDark);
    try {
      window.localStorage.setItem("si-theme", nextDark ? "dark" : "light");
    } catch {
      // ignore
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Переключить тему"
      title="Переключить тему"
      className={cn(
        "grid h-11 w-11 place-items-center rounded-full border border-line bg-surface/70 text-fg transition hover:border-primary/40 hover:bg-surface hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:hover:border-accent/40 dark:hover:text-accent dark:focus-visible:ring-accent",
        className,
      )}
    >
      <Sun className="hidden h-[18px] w-[18px] dark:block" aria-hidden="true" />
      <Moon className="block h-[18px] w-[18px] dark:hidden" aria-hidden="true" />
    </button>
  );
}
