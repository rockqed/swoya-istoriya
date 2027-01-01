"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence } from "framer-motion";
import { Images, Loader2, Plus, RefreshCw, WifiOff } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { CtaBand } from "@/components/ui/CtaBand";
import { Button, buttonVariants } from "@/components/ui/Button";
import { PortfolioCard } from "./PortfolioCard";
import { PortfolioModal } from "./PortfolioModal";
import { useData } from "@/components/providers/DataProvider";
import { cn, plural } from "@/lib/utils";
import type { Category, PortfolioItem } from "@/types";

type Filter = "all" | Category;

const PAGE_SIZE = 12;

function worksLabel(count: number): string {
  if (count % 10 === 1 && count % 100 !== 11) return "работа";
  if (count % 10 >= 2 && count % 10 <= 4 && (count % 100 < 12 || count % 100 > 14)) return "работы";
  return "работ";
}

export function PortfolioView() {
  const { portfolio, categories, loading, error, refresh } = useData();
  const loadingFirst = loading && portfolio.length === 0;
  const [filter, setFilter] = useState<Filter>("all");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [selected, setSelected] = useState<PortfolioItem | null>(null);

  const activeFilter: Filter =
    filter === "all" || categories.some((item) => item.id === filter) ? filter : "all";

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: portfolio.length };
    for (const category of categories) map[category.id] = 0;
    for (const item of portfolio) {
      if (item.category in map) map[item.category] += 1;
    }
    return map;
  }, [portfolio, categories]);

  const filtered = useMemo(
    () =>
      activeFilter === "all"
        ? portfolio
        : portfolio.filter((item) => item.category === activeFilter),
    [activeFilter, portfolio],
  );
  const shown = filtered.slice(0, visible);
  const remaining = filtered.length - shown.length;

  function selectFilter(next: Filter) {
    setFilter(next);
    setVisible(PAGE_SIZE);
  }

  const filters: { id: Filter; label: string }[] = [
    { id: "all", label: "Все" },
    ...categories.map((category) => ({ id: category.id, label: category.label })),
  ];

  return (
    <>
      <PageHeader
        eyebrow="Портфолио"
        title={
          <>
            Работы, у которых <span className="text-gradient">своя история</span>
          </>
        }
        description="Вышивка на одежде, домашнем текстиле и аксессуарах, корпоративный мерч и подарки. Более 3000 выполненных работ — здесь лишь часть из них. Нажмите на карточку, чтобы узнать подробности."
      />

      <section className="container py-10 sm:py-12 lg:py-14">
        <Reveal>
          <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Категории работ">
              {filters.map((item) => {
                const active = activeFilter === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => selectFilter(item.id)}
                    className={cn(
                      "inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:focus-visible:ring-accent",
                      active
                        ? "border-transparent bg-primary text-white shadow-glow-sm dark:bg-accent dark:text-[#141414] dark:shadow-lime"
                        : "border-line bg-surface/60 text-muted hover:border-primary/40 hover:text-fg dark:hover:border-accent/40",
                    )}
                  >
                    {item.label}
                    <span
                      className={cn(
                        "rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums leading-none",
                        active ? "bg-white/20 dark:bg-black/15" : "bg-surface-2 text-muted",
                      )}
                    >
                      {counts[item.id]}
                    </span>
                  </button>
                );
              })}
            </div>

            <p className="text-sm text-muted" aria-live="polite">
              {loadingFirst
                ? "Загружаем работы…"
                : error && portfolio.length === 0
                  ? "Не удалось загрузить работы"
                  : filtered.length > 0
                    ? `Показано ${shown.length} из ${filtered.length} ${worksLabel(filtered.length)}`
                    : portfolio.length === 0
                      ? "Работы скоро появятся"
                      : "В этой категории пока нет работ"}
            </p>
          </div>
        </Reveal>

        {shown.length > 0 ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
            <AnimatePresence mode="popLayout" initial={false}>
              {shown.map((item, index) => (
                <PortfolioCard key={item.id} item={item} index={index % PAGE_SIZE} onOpen={setSelected} />
              ))}
            </AnimatePresence>
          </div>
        ) : loadingFirst ? (
          <div className="surface-card mt-6 flex flex-col items-center gap-3 px-6 py-14 text-center text-sm text-muted">
            <Loader2 className="h-6 w-6 animate-spin text-primary dark:text-accent" aria-hidden="true" />
            Загружаем работы…
          </div>
        ) : error && portfolio.length === 0 ? (
          <div className="surface-card mt-6 flex flex-col items-center px-6 py-14 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent">
              <WifiOff className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="mt-4 font-display text-lg font-bold text-fg">Не удалось загрузить портфолио</p>
            <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">
              Похоже, связь с сервером прервалась. Проверьте интернет и попробуйте ещё раз — работы уже на
              месте.
            </p>
            <Button variant="primary" size="md" className="mt-5" onClick={() => void refresh()}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Попробовать снова
            </Button>
          </div>
        ) : portfolio.length === 0 ? (
          <div className="surface-card mt-6 flex flex-col items-center px-6 py-14 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent">
              <Images className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-xl font-bold text-fg">Портфолио пока пополняется</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
              Совсем скоро здесь появятся первые работы студии. А пока загляните в услуги или
              соберите заказ на вышивку в конструкторе.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <Link href="/uslugi" className={buttonVariants({ variant: "outline", size: "md" })}>
                Услуги
              </Link>
              <Link href="/kalkulyator" className={buttonVariants({ variant: "primary", size: "md" })}>
                Рассчитать стоимость
              </Link>
            </div>
          </div>
        ) : (
          <div className="surface-card mt-6 flex flex-col items-center px-6 py-14 text-center">
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent">
              <Images className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-xl font-bold text-fg">Здесь пока пусто</h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
              В этой категории ещё нет опубликованных работ. Посмотрите другие разделы — там точно
              найдётся что-то интересное.
            </p>
            <Button variant="outline" className="mt-5" onClick={() => selectFilter("all")}>
              Показать все работы
            </Button>
          </div>
        )}

        {remaining > 0 ? (
          <div className="mt-10 flex flex-col items-center gap-2">
            <Button variant="outline" size="lg" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
              <Plus className="h-5 w-5" aria-hidden="true" />
              Показать ещё {remaining}
            </Button>
            <p className="text-xs text-muted">
              Осталось {remaining} {worksLabel(remaining)}
            </p>
          </div>
        ) : shown.length > PAGE_SIZE ? (
          <p className="mt-10 text-center text-sm text-muted">
            Вы посмотрели все работы в этом разделе — спасибо за интерес!
          </p>
        ) : null}
      </section>

      <CtaBand
        title="Понравилась работа? Сделаю похожую — или совсем другую"
        description="Пришлите идею или референс: подберу шрифт, цвета ниток и расположение вышивки. Предварительную стоимость можно узнать в конструкторе заказа."
      />

      <PortfolioModal item={selected} onClose={() => setSelected(null)} />
    </>
  );
}
