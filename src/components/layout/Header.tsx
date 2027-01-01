"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { NAV_LINKS, isActivePath } from "@/config/nav";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";
import { MobileMenu } from "./MobileMenu";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { buttonVariants } from "@/components/ui/Button";

export function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = useCallback(() => setMenuOpen(false), []);

  return (
    <>
      {/*
        Важно: мобильное меню рендерится ВНЕ <header>. У header есть backdrop-blur
        (backdrop-filter), а backdrop-filter создаёт containing block для position: fixed —
        внутри хедера полноэкранная панель меню сжималась бы до высоты шапки (64 px).
      */}
      <header className="sticky top-0 z-50 border-b border-line/60 bg-bg/80 backdrop-blur-xl supports-[backdrop-filter]:bg-bg/70">
        <div className="container flex h-16 items-center justify-between gap-3 sm:h-[72px]">
          <Logo />

          <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Основная навигация">
            {NAV_LINKS.map((link) => {
              const active = isActivePath(pathname, link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center rounded-full px-3.5 py-2 text-[14.5px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-accent",
                    active
                      ? "bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent"
                      : "text-muted hover:bg-surface hover:text-fg",
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <SocialLinks ids={["vk", "max"]} size="sm" className="hidden md:flex" />
            <ThemeToggle />
            <Link
              href="/kalkulyator"
              className={buttonVariants({ size: "sm", className: "hidden h-11 sm:inline-flex" })}
            >
              Рассчитать
            </Link>
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Открыть меню"
              aria-expanded={menuOpen}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line bg-surface/70 text-fg transition hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:hover:border-accent/40 dark:hover:text-accent dark:focus-visible:ring-accent xl:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <MobileMenu open={menuOpen} onClose={closeMenu} />
    </>
  );
}
