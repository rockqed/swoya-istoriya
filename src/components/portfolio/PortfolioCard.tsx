"use client";

import { forwardRef } from "react";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useData } from "@/components/providers/DataProvider";
import { categoryLabel } from "@/lib/categories";
import { formatPrice, withBase } from "@/lib/utils";
import type { PortfolioItem } from "@/types";

interface PortfolioCardProps {
  item: PortfolioItem;
  onOpen: (item: PortfolioItem) => void;
  index?: number;
}

/**
 * forwardRef обязателен: карточки рендерятся внутри AnimatePresence (popLayout),
 * который вешает ref на дочерний элемент для измерения позиции при анимации.
 */
export const PortfolioCard = forwardRef<HTMLElement, PortfolioCardProps>(function PortfolioCard(
  { item, onOpen, index = 0 },
  ref,
) {
  const { categories } = useData();
  return (
    <motion.article
      ref={ref}
      layout
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3, delay: Math.min(index * 0.035, 0.25), ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <button
        type="button"
        onClick={() => onOpen(item)}
        aria-label={`Открыть работу: ${item.title}`}
        className="surface-card group flex h-full w-full flex-col overflow-hidden text-left transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-glow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-bg dark:hover:border-accent/40 dark:focus-visible:ring-accent"
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-2">
          <img
            src={withBase(item.image_url)}
            alt={item.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
          />
          <span className="absolute left-3 top-3 rounded-full bg-black/60 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-white backdrop-blur-md">
            {categoryLabel(categories, item.category)}
          </span>
          {item.price !== null && item.price !== undefined ? (
            <span className="absolute bottom-3 right-3 rounded-full bg-accent px-3 py-1 text-xs font-bold text-[#141414] shadow-lime">
              {formatPrice(item.price)}
            </span>
          ) : null}
        </div>
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <h3 className="font-display text-base font-bold leading-snug text-fg sm:text-lg">{item.title}</h3>
          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">{item.description}</p>
          <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary transition group-hover:gap-2 dark:text-accent">
            Подробнее
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </button>
    </motion.article>
  );
});
