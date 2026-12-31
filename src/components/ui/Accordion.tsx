"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";
import type { FaqItem } from "@/types";
import { cn } from "@/lib/utils";

interface AccordionProps {
  items: FaqItem[];
  defaultOpenId?: string | null;
}

export function Accordion({ items, defaultOpenId = null }: AccordionProps) {
  const [openId, setOpenId] = useState<string | null>(defaultOpenId);

  // Вопросы приходят из Supabase уже после первой отрисовки — открываем первый,
  // когда данные загрузились (если пользователь ещё ничего не открывал сам).
  useEffect(() => {
    if (!defaultOpenId) return;
    setOpenId((current) => current ?? defaultOpenId);
  }, [defaultOpenId]);

  if (!items.length) {
    return (
      <div className="surface-card px-6 py-10 text-center text-muted">
        Вопросы скоро появятся. А пока вы можете задать свой вопрос по телефону или во ВКонтакте.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `faq-panel-${item.id}`;
        return (
          <div
            key={item.id}
            className={cn(
              "overflow-hidden rounded-2xl border bg-surface/70 transition-colors duration-200",
              isOpen
                ? "border-primary/40 bg-surface dark:border-accent/35"
                : "border-line hover:border-primary/30 dark:hover:border-accent/30",
            )}
          >
            <button
              type="button"
              onClick={() => setOpenId(isOpen ? null : item.id)}
              aria-expanded={isOpen}
              aria-controls={panelId}
              className="flex min-h-[60px] w-full items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary dark:focus-visible:ring-accent sm:px-6"
            >
              <span className="font-display text-base font-semibold leading-snug sm:text-lg">
                {item.question}
              </span>
              <span
                className={cn(
                  "grid h-8 w-8 shrink-0 place-items-center rounded-full border transition-all duration-200",
                  isOpen
                    ? "rotate-45 border-transparent bg-accent text-[#141414]"
                    : "border-line text-muted",
                )}
                aria-hidden="true"
              >
                <Plus className="h-4 w-4" />
              </span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen ? (
                <motion.div
                  id={panelId}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <p className="px-5 pb-5 text-[15px] leading-relaxed text-muted sm:px-6 sm:pb-6">
                    {item.answer}
                  </p>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
