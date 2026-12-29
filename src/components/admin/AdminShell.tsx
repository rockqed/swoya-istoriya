"use client";

import { useEffect, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Calculator,
  Database,
  ExternalLink,
  FlaskConical,
  HelpCircle,
  Images,
  Loader2,
  LogOut,
  MessageSquareQuote,
} from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { useAuth } from "@/components/providers/AuthProvider";
import { useToast } from "@/components/providers/ToastProvider";
import { isActivePath } from "@/config/nav";
import { cn } from "@/lib/utils";

const ADMIN_NAV = [
  { href: "/admin/portfolio", label: "Портфолио", icon: Images },
  { href: "/admin/prices", label: "Цены и формулы", icon: Calculator },
  { href: "/admin/faq", label: "FAQ", icon: HelpCircle },
  { href: "/admin/reviews", label: "Отзывы", icon: MessageSquareQuote },
] as const;

function FullScreenLoader({ label = "Проверяем доступ…" }: { label?: string }) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-3 bg-bg px-4 text-center">
      <Loader2 className="h-7 w-7 animate-spin text-primary dark:text-accent" aria-hidden="true" />
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const { user, loading, mode, logout } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/admin/login");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return <FullScreenLoader />;
  }

  async function handleLogout() {
    try {
      await logout();
    } finally {
      toast("Вы вышли из панели управления", "info");
      router.replace("/admin/login");
    }
  }

  return (
    <div className="flex min-h-dvh flex-col bg-bg">
      <header className="sticky top-0 z-40 border-b border-line bg-bg/90 backdrop-blur-xl">
        <div className="container flex flex-wrap items-center gap-x-3 gap-y-2 pt-3">
          <Logo />
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold",
              mode === "demo"
                ? "bg-amber-400/15 text-amber-700 dark:text-amber-300"
                : "bg-accent/15 text-accent-700 dark:text-accent",
            )}
            title={
              mode === "demo"
                ? "Данные хранятся только в этом браузере (localStorage)"
                : "Данные хранятся в Supabase"
            }
          >
            {mode === "demo" ? (
              <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Database className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            {mode === "demo" ? "Демо-режим" : "Supabase"}
          </span>

          <div className="ml-auto flex items-center gap-1.5">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold text-muted transition hover:bg-surface hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-accent"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span className="hidden sm:inline">Открыть сайт</span>
              <span className="sm:hidden">Сайт</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-11 items-center gap-1.5 rounded-full border border-line px-3.5 text-sm font-semibold text-fg transition hover:border-red-400/60 hover:text-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-accent"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Выйти
            </button>
          </div>
        </div>

        <nav aria-label="Разделы панели управления" className="container mt-2 flex gap-1.5 overflow-x-auto pb-3">
          {ADMIN_NAV.map((item) => {
            const active = isActivePath(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex h-11 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-accent",
                  active
                    ? "bg-primary text-white shadow-glow-sm dark:bg-accent dark:text-[#141414]"
                    : "border border-line bg-surface/50 text-muted hover:border-primary/40 hover:text-fg dark:hover:border-accent/40",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="container flex-1 py-6 sm:py-8">{children}</main>

      <footer className="container pb-8 text-xs leading-relaxed text-muted">
        Панель управления студии «Своя история». {mode === "demo"
          ? "Демо-режим: изменения сохраняются только в этом браузере."
          : "Данные сохраняются в Supabase."}
      </footer>
    </div>
  );
}
