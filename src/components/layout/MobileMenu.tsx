"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Clock, MapPin, Phone, X } from "lucide-react";
import { NAV_LINKS, isActivePath } from "@/config/nav";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { buttonVariants } from "@/components/ui/Button";

interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const pathname = usePathname();
  const panelRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    onClose();
    // закрываем меню при смене маршрута
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const getFocusable = () => {
      if (!panel) return [] as HTMLElement[];
      return Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (element) => element.getClientRects().length > 0 && !element.hasAttribute("disabled"),
      );
    };

    // Переводим фокус внутрь меню, чтобы Tab не уводил на страницу под ним.
    const initial = getFocusable()[0] ?? panel;
    initial?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const items = getFocusable();
      if (!panel) return;
      if (items.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      const inside = active ? panel.contains(active) : false;
      if (event.shiftKey) {
        if (!inside || active === first) {
          event.preventDefault();
          last.focus();
        }
      } else if (!inside || active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
      // Возвращаем фокус на кнопку, с которой открыли меню.
      if (previousFocus && document.contains(previousFocus)) previousFocus.focus();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[90] xl:hidden" role="dialog" aria-modal="true" aria-label="Меню сайта">
          <motion.div
            className="absolute inset-0 bg-black/65 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.aside
            ref={panelRef}
            tabIndex={-1}
            className="absolute inset-y-0 right-0 flex w-[88%] max-w-[400px] flex-col overflow-y-auto bg-bg shadow-2xl outline-none"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
              <Logo onClick={onClose} />
              <button
                type="button"
                onClick={onClose}
                aria-label="Закрыть меню"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-line text-fg transition hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:hover:border-accent/40 dark:hover:text-accent dark:focus-visible:ring-accent"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav className="flex-1 px-4 py-4" aria-label="Мобильная навигация">
              <ul className="space-y-1">
                {NAV_LINKS.map((link, index) => {
                  const active = isActivePath(pathname, link.href);
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={onClose}
                        aria-current={active ? "page" : undefined}
                        className={cn(
                          "flex min-h-[52px] items-center justify-between gap-3 rounded-2xl px-4 text-[16px] font-semibold transition",
                          active
                            ? "bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent"
                            : "text-fg hover:bg-surface",
                        )}
                      >
                        <span>{link.label}</span>
                        <span className="text-xs font-semibold tabular-nums text-muted">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            <div className="space-y-4 border-t border-line px-5 py-5">
              <Link href="/kalkulyator" onClick={onClose} className={buttonVariants({ size: "lg", className: "w-full" })}>
                Рассчитать стоимость
              </Link>
              <div className="grid gap-2.5 text-sm">
                <a
                  href={siteConfig.phoneHref}
                  className="inline-flex min-h-11 items-center gap-3 font-semibold text-fg transition hover:text-primary dark:hover:text-accent"
                >
                  <Phone className="h-4 w-4 shrink-0 text-primary dark:text-accent" aria-hidden="true" />
                  {siteConfig.phone}
                </a>
                <p className="flex items-start gap-3 text-muted">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary dark:text-accent" aria-hidden="true" />
                  <span>
                    {siteConfig.address.mall}, {siteConfig.address.floor}
                    <br />
                    {siteConfig.address.street}, {siteConfig.address.city}
                  </span>
                </p>
                <p className="flex items-center gap-3 text-muted">
                  <Clock className="h-4 w-4 shrink-0 text-primary dark:text-accent" aria-hidden="true" />
                  {siteConfig.hours.short}
                </p>
              </div>
              <SocialLinks />
            </div>
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
