"use client";

import Link from "next/link";
import { CalendarDays, Sparkles } from "lucide-react";
import { Modal } from "@/components/ui/Modal";
import { SocialIcon } from "@/components/ui/SocialIcons";
import { buttonVariants } from "@/components/ui/Button";
import { useData } from "@/components/providers/DataProvider";
import { siteConfig } from "@/config/site";
import { categoryLabel } from "@/lib/categories";
import { cn, formatDate, formatPrice, withBase } from "@/lib/utils";
import type { PortfolioItem } from "@/types";

interface PortfolioModalProps {
  item: PortfolioItem | null;
  onClose: () => void;
}

export function PortfolioModal({ item, onClose }: PortfolioModalProps) {
  const { categories } = useData();
  return (
    <Modal open={Boolean(item)} onClose={onClose} size="xl" floatingClose>
      {item ? (
        <div className="grid md:grid-cols-[1.1fr_1fr]">
          <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-2 md:aspect-auto md:min-h-[440px]">
            <img
              src={withBase(item.image_url)}
              alt={item.title}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </div>
          <div className="flex flex-col p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] text-primary dark:bg-accent/10 dark:text-accent">
                {categoryLabel(categories, item.category)}
              </span>
              {item.created_at ? (
                <span className="inline-flex items-center gap-1.5 text-xs text-muted">
                  <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                  {formatDate(item.created_at)}
                </span>
              ) : null}
            </div>

            <h2 className="mt-3 font-display text-2xl font-bold leading-tight text-fg sm:text-[1.7rem]">
              {item.title}
            </h2>
            <p className="mt-3 whitespace-pre-line text-[15px] leading-relaxed text-muted">
              {item.description}
            </p>

            <div className="mt-6 rounded-2xl border border-line bg-surface/70 p-4">
              <p className="text-xs font-medium uppercase tracking-[0.12em] text-muted">
                Стоимость
              </p>
              <p className="mt-1 font-display text-3xl font-bold text-fg">
                {item.price !== null && item.price !== undefined ? (
                  <>
                    {formatPrice(item.price)}
                    <span className="ml-2 align-middle text-xs font-medium text-muted">ориентировочно</span>
                  </>
                ) : (
                  "рассчитаю индивидуально"
                )}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-muted">
                Итоговая цена зависит от изделия, размера вышивки и сложности рисунка. Точную сумму
                подскажу после согласования макета.
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <Link href="/kalkulyator" onClick={onClose} className={buttonVariants({ size: "md", className: "w-full" })}>
                <Sparkles className="h-4 w-4" aria-hidden="true" />
                Рассчитать похожий заказ
              </Link>
              <a
                href={siteConfig.socials.vk.chatUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(buttonVariants({ variant: "outline", size: "md" }), "w-full")}
              >
                <SocialIcon id="vk" className="h-4 w-4" />
                Хочу так же — написать во ВКонтакте
              </a>
            </div>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
