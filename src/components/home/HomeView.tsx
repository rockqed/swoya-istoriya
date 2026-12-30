"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  Clock,
  Images,
  Loader2,
  MessageSquareText,
  Palette,
  Scissors,
  Shirt,
  Sparkles,
  Truck,
  WifiOff,
} from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { buttonVariants } from "@/components/ui/Button";
import { PortfolioCard } from "@/components/portfolio/PortfolioCard";
import { PortfolioModal } from "@/components/portfolio/PortfolioModal";
import { SocialIcon } from "@/components/ui/SocialIcons";
import { useData } from "@/components/providers/DataProvider";
import { siteConfig } from "@/config/site";
import { cn, withBase } from "@/lib/utils";
import type { PortfolioItem } from "@/types";

const SERVICES = [
  {
    id: "vyshivka",
    icon: Shirt,
    title: "Вышивка на изделиях",
    description:
      "Именная и подарочная вышивка на ваших вещах: халаты, полотенца, худи, футболки, детские вещи и метрики.",
    points: ["Имена, даты и тёплые надписи", "Разработаем макет с нуля", "Работаем с вашим изделием"],
    href: "/uslugi#vyshivka",
  },
  {
    id: "korporativ",
    icon: Building2,
    title: "Корпоративная вышивка и мерч",
    description:
      "Логотипы на футболках, поло, худи и фартуках — для команд, кофеен, автопарков и мероприятий.",
    points: ["Вышивка в цветах вашего бренда", "Партии от одного изделия", "Работаем с организациями"],
    href: "/uslugi#korporativ",
  },
  {
    id: "poshiv",
    icon: Scissors,
    title: "Пошив изделий и ткани",
    description:
      "Подберём ткань и сошьём изделие под вышивку, если нужной вещи нет в наличии или нужен особый размер.",
    points: ["Подбор ткани и фурнитуры", "Пошив под размер вышивки", "Индивидуальные заказы"],
    href: "/uslugi#poshiv",
  },
];

const PROCESS = [
  {
    icon: MessageSquareText,
    title: "Расскажите идею",
    text: "Напишите во ВКонтакте или приходите в студию. Поможем сформулировать, что и где вышить.",
  },
  {
    icon: Palette,
    title: "Согласуем макет",
    text: "Подберём шрифт, цвета ниток и расположение. Посчитаем точную стоимость и срок.",
  },
  {
    icon: Sparkles,
    title: "Вышиваем",
    text: "Аккуратно вышиваем на профессиональном оборудовании и проверяем каждую деталь.",
  },
  {
    icon: Truck,
    title: "Отдаём готовое",
    text: "Забирайте в студии в ТЦ «Фестиваль» или отправим удобной доставкой по всей России.",
  },
];

const TRUST = [
  { label: siteConfig.stats.works, text: "выполненных работ" },
  { label: siteConfig.stats.experience, text: "в машинной вышивке" },
  { label: siteConfig.stats.delivery, text: "отправляем заказы" },
];

export function HomeView() {
  const { portfolio, loading, error, refresh } = useData();
  const [selected, setSelected] = useState<PortfolioItem | null>(null);
  const latest = portfolio.slice(0, 6);

  return (
    <>
      {/* ------------------------------- HERO ------------------------------- */}
      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="bg-grid mask-fade absolute inset-0 opacity-70" />
          <div className="absolute -left-32 -top-28 h-[440px] w-[440px] rounded-full bg-primary/25 blur-[120px] dark:bg-primary/35" />
          <div className="absolute -right-24 top-20 h-[400px] w-[400px] rounded-full bg-accent/25 blur-[120px] dark:bg-accent/[0.13]" />
        </div>

        <div className="container grid items-center gap-12 pb-14 pt-10 sm:pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-24 lg:pt-20">
          <div>
            <Reveal>
              <span className="eyebrow">
                <span className="h-1.5 w-1.5 rounded-full bg-accent-600 dark:bg-accent" aria-hidden="true" />
                Студия машинной вышивки в Чите
              </span>
            </Reveal>
            <Reveal delay={0.06}>
              <h1 className="mt-5 font-display text-[2.45rem] font-bold leading-[1.06] tracking-tight text-fg sm:text-6xl lg:text-[4.05rem]">
                Ваша история,
                <br />
                вышитая <span className="text-gradient">с любовью</span>
              </h1>
            </Reveal>
            <Reveal delay={0.12}>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
                Вышиваем имена, памятные даты и логотипы на одежде, полотенцах и аксессуарах.
                Поможем придумать идею, подберём ткань и сошьём изделие — чтобы подарок стал
                по-настоящему личным.
              </p>
            </Reveal>
            <Reveal delay={0.18} className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link href="/kalkulyator" className={buttonVariants({ size: "lg" })}>
                Рассчитать стоимость
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link href="/portfolio" className={buttonVariants({ size: "lg", variant: "outline" })}>
                Смотреть портфолио
              </Link>
            </Reveal>
            <Reveal delay={0.24} className="mt-8 flex flex-wrap gap-x-6 gap-y-3">
              {TRUST.map((item) => (
                <div key={item.label} className="flex items-baseline gap-2">
                  <span className="font-display text-lg font-bold text-fg">{item.label}</span>
                  <span className="text-sm text-muted">{item.text}</span>
                </div>
              ))}
            </Reveal>
          </div>

          {/* Коллаж из работ */}
          <Reveal delay={0.15} className="relative mx-auto w-full max-w-[540px]">
            <div className="relative h-[400px] sm:h-[480px] lg:h-[540px]">
              <div className="absolute right-0 top-0 flex h-[78%] w-[82%] flex-col justify-between overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-primary-700 via-primary-600 to-[#2A0F4A] p-6 shadow-soft sm:p-7">
                <div className="bg-dots absolute inset-0 opacity-20" aria-hidden="true" />
                <div
                  className="absolute -right-12 -top-12 h-52 w-52 rounded-full bg-accent/30 blur-[70px]"
                  aria-hidden="true"
                />
                <img
                  src={withBase("/logo.svg")}
                  alt=""
                  aria-hidden="true"
                  className="absolute -bottom-8 -right-6 h-52 w-52 opacity-15"
                />
                <span className="relative inline-flex w-fit items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/90 backdrop-blur-sm">
                  Студия в Чите
                </span>
                <div className="relative pb-10 sm:pb-0">
                  <p className="font-display text-2xl font-bold leading-tight text-white sm:text-[1.7rem]">
                    История, вышитая вручную
                  </p>
                  <p className="mt-2 max-w-[15rem] text-sm leading-snug text-white/75">
                    Имена, даты и логотипы на одежде и текстиле
                  </p>
                </div>
              </div>

              <motion.div
                animate={{ y: [0, -9, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="absolute bottom-0 left-0 flex w-[56%] items-center gap-2.5 overflow-hidden rounded-[1.6rem] border-[6px] border-bg bg-surface p-3 shadow-glow sm:w-[58%] sm:gap-3 sm:p-5"
              >
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-2xl bg-accent text-[#141414] shadow-lime sm:h-11 sm:w-11">
                  <Sparkles className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                </span>
                <span className="leading-tight">
                  <span className="block text-xs font-bold text-fg sm:text-sm">Ручная проработка макета</span>
                  <span className="mt-1 block text-[11px] text-muted sm:text-xs">до утверждения вышивки</span>
                </span>
              </motion.div>

              <div className="absolute bottom-[10%] right-[6%] hidden items-center gap-2 rounded-full border border-line bg-bg/90 px-4 py-2 text-xs font-semibold text-fg shadow-soft backdrop-blur-md sm:flex">
                <Clock className="h-3.5 w-3.5 text-primary dark:text-accent" aria-hidden="true" />
                {siteConfig.hours.short}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------- STATS ------------------------------ */}
      <section className="border-y border-line bg-surface/50" aria-label="Студия в цифрах">
        <div className="container grid grid-cols-1 gap-6 py-8 sm:grid-cols-3 sm:py-10">
          {[
            { value: siteConfig.stats.works, label: "выполненных работ", note: "для частных клиентов и компаний" },
            { value: siteConfig.stats.experience, label: "машинной вышивке", note: "любим детали и аккуратность" },
            { value: siteConfig.stats.delivery, label: "доставка заказов", note: "отправляем по всей России" },
          ].map((stat, index) => (
            <Reveal key={stat.label} delay={index * 0.07} className="flex items-start gap-4">
              <span className="font-display text-4xl font-bold leading-none text-primary dark:text-accent sm:text-[2.75rem]">
                {stat.value}
              </span>
              <span className="pt-1">
                <span className="block font-semibold text-fg">{stat.label}</span>
                <span className="mt-0.5 block text-sm text-muted">{stat.note}</span>
              </span>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ------------------------------ SERVICES ---------------------------- */}
      <section className="py-16 sm:py-20 lg:py-24">
        <div className="container">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Чем помогаем"
              title="Три направления — один внимательный подход"
              description="От именной вышивки на подарке до корпоративной партии мерча и пошива изделия с нуля."
            />
            <Reveal delay={0.1} className="shrink-0">
              <Link href="/uslugi" className={buttonVariants({ variant: "outline", size: "md" })}>
                Все услуги
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>

          <div className="mt-10 grid gap-5 md:grid-cols-3 lg:gap-6">
            {SERVICES.map((service, index) => {
              const Icon = service.icon;
              return (
                <Reveal key={service.id} delay={index * 0.08} className="h-full">
                  <Link
                    href={service.href}
                    className="surface-card group flex h-full flex-col overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-glow-sm dark:hover:border-accent/40"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden bg-gradient-to-br from-primary-700 via-primary-600 to-[#2A0F4A]">
                      <div className="bg-dots absolute inset-0 opacity-20" aria-hidden="true" />
                      <div
                        className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-accent/25 blur-[55px]"
                        aria-hidden="true"
                      />
                      <img
                        src={withBase("/logo.svg")}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        decoding="async"
                        className="absolute -bottom-7 -right-4 h-36 w-36 opacity-15 transition-transform duration-500 group-hover:scale-105"
                      />
                      <Icon
                        className="absolute bottom-4 right-4 h-14 w-14 text-white/20 transition-transform duration-500 group-hover:-rotate-6"
                        aria-hidden="true"
                      />
                      <span className="absolute left-4 top-4 grid h-11 w-11 place-items-center rounded-2xl bg-accent text-[#141414] shadow-lime">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <h3 className="font-display text-xl font-bold text-fg">{service.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{service.description}</p>
                      <ul className="mt-4 space-y-2">
                        {service.points.map((point) => (
                          <li key={point} className="flex items-start gap-2.5 text-sm text-fg/90">
                            <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent">
                              <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                            </span>
                            {point}
                          </li>
                        ))}
                      </ul>
                      <span className="mt-5 inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-primary transition group-hover:gap-2.5 dark:text-accent">
                        Подробнее об услуге
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ------------------------------ PROCESS ----------------------------- */}
      <section className="relative overflow-hidden border-y border-line bg-surface/40 py-16 sm:py-20 lg:py-24">
        <div className="bg-dots pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
        <div className="container relative">
          <SectionHeading
            eyebrow="Как мы работаем"
            title="От идеи до готовой вещи — четыре простых шага"
            align="center"
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {PROCESS.map((step, index) => {
              const Icon = step.icon;
              return (
                <Reveal key={step.title} delay={index * 0.08} className="h-full">
                  <div className="relative flex h-full flex-col rounded-3xl border border-line bg-bg/80 p-5 backdrop-blur-sm sm:p-6">
                    <span className="absolute right-5 top-4 font-display text-4xl font-bold text-primary/10 dark:text-accent/15">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={cn(
                        "grid h-12 w-12 place-items-center rounded-2xl",
                        index === 0 && "bg-accent text-[#141414]",
                        index === 1 && "bg-primary text-white",
                        index === 2 && "bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent",
                        index === 3 && "bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent",
                      )}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 font-display text-lg font-bold text-fg">{step.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{step.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ----------------------------- PORTFOLIO ---------------------------- */}
      <section className="py-16 sm:py-20 lg:py-24">
        <div className="container">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Портфолио"
              title="Свежие работы студии"
              description="Вышивка на одежде, домашнем текстиле и аксессуарах, корпоративный мерч и подарки — всё вышито в Чите."
            />
            <Reveal delay={0.1} className="shrink-0">
              <Link href="/portfolio" className={buttonVariants({ variant: "outline", size: "md" })}>
                Всё портфолио
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>

          {latest.length > 0 ? (
            <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {latest.map((item, index) => (
                <PortfolioCard key={item.id} item={item} index={index} onOpen={setSelected} />
              ))}
            </div>
          ) : loading ? (
            <div className="mt-10 flex items-center justify-center gap-3 rounded-3xl border border-dashed border-line px-6 py-14 text-sm text-muted">
              <Loader2 className="h-5 w-5 animate-spin text-primary dark:text-accent" aria-hidden="true" />
              Загружаем работы…
            </div>
          ) : error ? (
            <div className="mt-10 flex flex-col items-center rounded-3xl border border-dashed border-line bg-surface/40 px-6 py-14 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent">
                <WifiOff className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="mt-4 font-display text-lg font-bold text-fg">Не удалось загрузить работы</p>
              <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">
                Проверьте соединение с интернетом и попробуйте ещё раз.
              </p>
              <button
                type="button"
                onClick={() => void refresh()}
                className={cn(buttonVariants({ variant: "outline", size: "md" }), "mt-5")}
              >
                Попробовать снова
              </button>
            </div>
          ) : (
            <div className="mt-10 flex flex-col items-center rounded-3xl border border-dashed border-line bg-surface/40 px-6 py-14 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent">
                <Images className="h-6 w-6" aria-hidden="true" />
              </span>
              <p className="mt-4 font-display text-lg font-bold text-fg">Первые работы скоро появятся</p>
              <p className="mt-1 max-w-md text-sm leading-relaxed text-muted">
                Портфолио уже пополняется. А пока можно посмотреть услуги или рассчитать стоимость
                вышивки в калькуляторе.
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
          )}
        </div>
      </section>

      {/* -------------------------------- CTA ------------------------------- */}
      <section className="pb-16 sm:pb-20 lg:pb-24">
        <div className="container">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary-700 via-primary-600 to-[#3F1370] px-6 py-12 text-white shadow-glow sm:rounded-[2.5rem] sm:px-12 sm:py-16 lg:px-16">
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                <div className="bg-dots absolute inset-0 opacity-[0.12]" />
                <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-accent/30 blur-[90px]" />
                <div className="absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-[#F3A3BF]/20 blur-[90px]" />
              </div>
              <div className="relative grid items-center gap-8 lg:grid-cols-[1.35fr_1fr]">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/90">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                    Начнём вашу историю
                  </span>
                  <h2 className="mt-4 font-display text-3xl font-bold leading-[1.12] sm:text-4xl lg:text-[2.7rem]">
                    Расскажите идею — мы вышьем её вместе
                  </h2>
                  <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80">
                    Посчитайте предварительную стоимость в калькуляторе за минуту или напишите нам во
                    ВКонтакте: подскажем по макету, тканям и срокам.
                  </p>
                </div>
                <div className="flex flex-col gap-3">
                  <Link href="/kalkulyator" className={buttonVariants({ size: "lg", className: "w-full" })}>
                    Рассчитать заказ
                    <ArrowRight className="h-5 w-5" aria-hidden="true" />
                  </Link>
                  <a
                    href={siteConfig.socials.vk.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      buttonVariants({ size: "lg", variant: "outline" }),
                      "w-full border-white/30 bg-white/5 text-white hover:border-white/60 hover:bg-white/10 dark:hover:border-white/60 dark:hover:bg-white/10",
                    )}
                  >
                    <SocialIcon id="vk" className="h-5 w-5" />
                    Написать во ВКонтакте
                  </a>
                  <a
                    href={siteConfig.phoneHref}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full text-sm font-medium text-white/80 underline-offset-4 transition hover:text-white hover:underline"
                  >
                    или позвоните: {siteConfig.phone}
                  </a>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <PortfolioModal item={selected} onClose={() => setSelected(null)} />
    </>
  );
}
