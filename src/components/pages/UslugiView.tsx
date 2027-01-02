"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Check,
  Gift,
  Scissors,
  Send,
  Shirt,
  Sparkles,
} from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CtaBand } from "@/components/ui/CtaBand";
import { buttonVariants } from "@/components/ui/Button";
import { useData } from "@/components/providers/DataProvider";
import { ITEM_TYPES, ITEM_TYPE_ORDER } from "@/config/catalog";
import { embroideryLimit, FAMILY_BY_ITEM } from "@/components/calculator/embroidery";
import { siteConfig } from "@/config/site";
import { calculatePriceRange, findPricingRow } from "@/lib/calculator";
import { cn, formatPrice, withBase } from "@/lib/utils";
import type { CalculatorSettings, Category, ItemType, PortfolioItem, PricingItem } from "@/types";

interface ServiceSection {
  id: string;
  icon: typeof Shirt;
  kicker: string;
  title: string;
  lead: string;
  paragraphs: string[];
  bullets: string[];
  categories: Category[];
  primaryCta: { href: string; label: string };
  secondaryCta?: { href: string; label: string; external?: boolean };
  accent: "primary" | "accent";
}

const SECTIONS: ServiceSection[] = [
  {
    id: "vyshivka",
    icon: Gift,
    kicker: "Личные и подарочные заказы",
    title: "Вышивка на изделиях",
    lead: "Именная вышивка, которая превращает обычную вещь в личную историю.",
    paragraphs: [
      "Вышиваю имена, даты, короткие фразы и небольшие сюжеты на халатах, полотенцах, худи, футболках, детских вещах, подушках и метриках. Можно принести своё изделие или выбрать готовое у меня.",
      "Перед работой показываю макет: размер, шрифт, цвета ниток и место вышивки. Так вы точно знаете, как будет выглядеть готовая вещь.",
    ],
    bullets: [
      "Халаты и полотенца с именем — классический подарок",
      "Метрики для новорождённых с датой и ростом",
      "Детские толстовки и футболки с любимыми героями",
      "Худи и свитшоты с минималистичной вышивкой",
      "Шевроны и нашивки на заказ",
    ],
    categories: [
      "robes",
      "towels",
      "hoodies",
      "tshirts",
      "paired",
      "toys-metrics",
      "pillows",
      "shoppers",
      "photo-embroidery",
    ],
    primaryCta: { href: "/kalkulyator", label: "Рассчитать вышивку" },
    secondaryCta: { href: "/portfolio", label: "Смотреть работы" },
    accent: "primary",
  },
  {
    id: "korporativ",
    icon: Building2,
    kicker: "Для компаний и команд",
    title: "Корпоративная вышивка и мерч",
    lead: "Логотип, который приятно носить: аккуратная вышивка в цветах вашего бренда.",
    paragraphs: [
      "Брендирую футболки, поло, худи, свитшоты и фартуки. Вышивка выглядит дороже печати, не выцветает и выдерживает частые стирки — идеально для формы, униформы и подарков сотрудникам.",
      "Работаю с компаниями, кофейнями, автопарками и организаторами мероприятий. Помогу с макетом логотипа под вышивку и подберу изделия под бюджет.",
    ],
    bullets: [
      "Вышивка логотипа на груди, спине и рукавах",
      "Партии от одного изделия — без минимального тиража",
      "Шевроны, нашивки и именные бейджи для персонала",
      "Фартуки и форма для кофеен, салонов и мастерских",
      "Отсрочка и документы для юридических лиц — по договорённости",
    ],
    categories: ["logos", "aprons", "tshirts", "hoodies", "shoppers"],
    primaryCta: { href: "/kalkulyator", label: "Рассчитать заказ" },
    secondaryCta: { href: siteConfig.phoneHref, label: "Обсудить по телефону", external: true },
    accent: "accent",
  },
  {
    id: "poshiv",
    icon: Scissors,
    kicker: "Когда нужной вещи нет под рукой",
    title: "Пошив изделий и ткани",
    lead: "Подберу ткань и сошью изделие специально под вашу вышивку.",
    paragraphs: [
      "Не обязательно искать готовое изделие в магазинах: помогу выбрать ткань, фурнитуру и цвет, а затем сошью вещь под нужный размер и размещение вышивки.",
      "Пошив можно добавить прямо в конструкторе заказа — выберите пункт «Нужен пошив», и стоимость сразу появится в расчёте. Если изделие нестандартное, итоговую цену уточню после обсуждения.",
    ],
    bullets: [
      "Халаты, фартуки и домашний текстиль",
      "Подушки, чехлы и аксессуары для авто",
      "Подбор ткани, ниток и фурнитуры в тон",
      "Индивидуальный размер и посадка",
      "Готовое изделие сразу с вышивкой — забирайте и дарите",
    ],
    categories: ["robes", "aprons", "pillows", "towels", "paired", "shoppers"],
    primaryCta: { href: "/kalkulyator", label: "Рассчитать с пошивом" },
    secondaryCta: { href: siteConfig.phoneHref, label: "Позвонить в студию", external: true },
    accent: "primary",
  },
];

const TERMS = [
  {
    icon: Gift,
    title: "Именная вышивка",
    text: "1–3 рабочих дня на готовом изделии — халаты, полотенца, худи, футболки, детские вещи.",
  },
  {
    icon: Scissors,
    title: "Пошив изделия",
    text: "3–7 рабочих дней: подбор ткани и фурнитуры, пошив и вышивка под ключ.",
  },
  {
    icon: Building2,
    title: "Корпоративные партии",
    text: "От 5 рабочих дней — точный срок зависит от тиража и выбранных изделий.",
  },
];

const EXTRAS = [
  {
    icon: Sparkles,
    title: "Разработка макета",
    text: "Соберу композицию из вашей идеи, референса или логотипа и покажу, как она ляжет на изделие.",
  },
  {
    icon: Shirt,
    title: "Своё изделие",
    text: "Приносите свою вещь — проверю ткань, подберу стабилизатор и расположение вышивки.",
  },
  {
    icon: Send,
    title: "Доставка по России",
    text: "Отправлю готовый заказ в другой город удобной службой доставки. Стоимость уточню заранее.",
  },
];

/**
 * Ориентир для таблицы цен: небольшая простая вышивка 10 × 10 см (100 см²).
 * Если на изделии такой размер не помещается (кепка — передняя панель 11 × 6 см),
 * ориентир уменьшается до предела места вышивки.
 */
const PRICE_REFERENCE_CM = 10;

function referenceSize(type: ItemType): { width: number; height: number } {
  const family = FAMILY_BY_ITEM[type];
  const position = family === "cap" || family === "patch" || family === "towel" ? "center" : "chest_center";
  const limit = embroideryLimit(family, position);
  return {
    width: Math.min(PRICE_REFERENCE_CM, limit.maxW),
    height: Math.min(PRICE_REFERENCE_CM, limit.maxH),
  };
}

interface PriceRow {
  type: ItemType;
  label: string;
  /** «от» на своём изделии (без пошива, обычный заказ, простая вышивка) */
  ownFrom: number;
  /** «от» с пошивом изделия; null — пошив считается индивидуально */
  sewFrom: number | null;
}

/** Считает «от … ₽» по тем же формулам, что и конструктор заказа, используя актуальный прайс. */
function calculatePriceTable(pricing: PricingItem[], settings: CalculatorSettings): PriceRow[] {
  return ITEM_TYPE_ORDER.map((type) => {
    const { width, height } = referenceSize(type);
    const common = {
      itemType: type,
      width,
      height,
      priority: false,
      pricing,
      settings,
    };
    const own = calculatePriceRange({ ...common, sewing: false });
    const row = findPricingRow(pricing, type);
    const sew = row.sewing_price > 0 ? calculatePriceRange({ ...common, sewing: true }) : null;
    return {
      type,
      label: ITEM_TYPES[type].label,
      ownFrom: Math.min(own.min.total, own.max.total),
      sewFrom: sew ? Math.min(sew.min.total, sew.max.total) : null,
    };
  });
}

function pickGallery(items: PortfolioItem[], categories: Category[]): { url: string; title: string }[] {
  return items
    .filter((item) => categories.includes(item.category))
    .slice(0, 4)
    .map((item) => ({ url: item.image_url, title: item.title }));
}

export function UslugiView() {
  const { portfolio, pricing, settings } = useData();
  const priceRows = useMemo(() => calculatePriceTable(pricing, settings), [pricing, settings]);

  return (
    <>
      <PageHeader
        eyebrow="Услуги"
        title={
          <>
            Вышивка, мерч и пошив — <span className="text-gradient">в одном месте</span>
          </>
        }
        description="Студия «Своя история» в Чите помогает превратить вещь в подарок с историей: вышиваю на ваших изделиях, создаю корпоративный мерч и шью изделия под вышивку."
      >
        <nav aria-label="Разделы услуг" className="flex flex-wrap gap-2">
          {SECTIONS.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="inline-flex min-h-[44px] items-center rounded-full border border-line bg-surface/70 px-4 text-sm font-semibold text-fg transition hover:border-primary/50 hover:text-primary dark:hover:border-accent/50 dark:hover:text-accent"
            >
              {section.title}
            </a>
          ))}
          <a
            href="#ceny"
            className="inline-flex min-h-[44px] items-center rounded-full border border-line bg-surface/70 px-4 text-sm font-semibold text-fg transition hover:border-primary/50 hover:text-primary dark:hover:border-accent/50 dark:hover:text-accent"
          >
            Цены
          </a>
        </nav>
      </PageHeader>

      <div className="space-y-16 py-12 sm:space-y-20 sm:py-16 lg:space-y-24 lg:py-20">
        {SECTIONS.map((section, index) => {
          const Icon = section.icon;
          const gallery = pickGallery(portfolio, section.categories);
          const reversed = index % 2 === 1;
          return (
            <section key={section.id} id={section.id} className="scroll-mt-24">
              <div className="container">
                <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
                  <Reveal className={cn(reversed && "lg:order-2")}>
                    <span className="eyebrow">
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      {section.kicker}
                    </span>
                    <h2 className="mt-4 font-display text-3xl font-bold leading-[1.12] text-fg sm:text-4xl">
                      {section.title}
                    </h2>
                    <p className="mt-4 text-lg font-medium leading-relaxed text-fg">{section.lead}</p>
                    {section.paragraphs.map((paragraph) => (
                      <p key={paragraph} className="mt-3 text-[15px] leading-relaxed text-muted">
                        {paragraph}
                      </p>
                    ))}
                    <ul className="mt-6 grid gap-2.5 sm:grid-cols-2">
                      {section.bullets.map((bullet) => (
                        <li key={bullet} className="flex items-start gap-2.5 text-sm leading-snug text-fg/90">
                          <span
                            className={cn(
                              "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full",
                              section.accent === "accent"
                                ? "bg-accent/25 text-accent-700 dark:bg-accent/15 dark:text-accent"
                                : "bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent",
                            )}
                          >
                            <Check className="h-3 w-3" strokeWidth={3} aria-hidden="true" />
                          </span>
                          {bullet}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                      <Link href={section.primaryCta.href} className={buttonVariants({ size: "md" })}>
                        {section.primaryCta.label}
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                      {section.secondaryCta ? (
                        section.secondaryCta.external ? (
                          <a
                            href={section.secondaryCta.href}
                            target={section.secondaryCta.href.startsWith("http") ? "_blank" : undefined}
                            rel="noopener noreferrer"
                            className={buttonVariants({ size: "md", variant: "outline" })}
                          >
                            {section.secondaryCta.label}
                          </a>
                        ) : (
                          <Link href={section.secondaryCta.href} className={buttonVariants({ size: "md", variant: "outline" })}>
                            {section.secondaryCta.label}
                          </Link>
                        )
                      ) : null}
                    </div>
                  </Reveal>

                  <Reveal delay={0.1} className={cn(reversed && "lg:order-1")}>
                    {gallery.length > 0 ? (
                      <div className="grid grid-cols-2 gap-3 sm:gap-4">
                        {gallery.map((image, imageIndex) => (
                          <div
                            key={`${image.url}-${imageIndex}`}
                            className={cn(
                              "group relative overflow-hidden rounded-2xl border border-line bg-surface-2 sm:rounded-3xl",
                              imageIndex % 3 === 0 ? "aspect-[4/5]" : "aspect-[4/3]",
                              imageIndex === 1 && "mt-6 sm:mt-8",
                              imageIndex === 3 && "mt-6 sm:mt-8",
                            )}
                          >
                            <img
                              src={withBase(image.url)}
                              alt={image.title}
                              loading="lazy"
                              decoding="async"
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                            />
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-primary-700 via-primary-600 to-[#2A0F4A] p-6 shadow-glow sm:p-8">
                        <div className="bg-dots absolute inset-0 opacity-20" aria-hidden="true" />
                        <div
                          className="absolute -right-12 -top-12 h-56 w-56 rounded-full bg-accent/30 blur-[75px]"
                          aria-hidden="true"
                        />
                        <img
                          src={withBase("/logo.svg")}
                          alt=""
                          aria-hidden="true"
                          className="absolute -bottom-10 -right-6 h-56 w-56 opacity-15"
                        />
                        <span className="relative grid h-14 w-14 place-items-center rounded-2xl bg-accent text-[#141414] shadow-lime">
                          <Icon className="h-6 w-6" aria-hidden="true" />
                        </span>
                        <div className="relative mt-10">
                          <p className="font-display text-2xl font-bold leading-tight text-white sm:text-3xl">
                            Фото работ — в портфолио
                          </p>
                          <p className="mt-2 max-w-sm text-sm leading-relaxed text-white/75">
                            Здесь появятся фотографии выполненных заказов этого направления. Реальные
                            работы студии — в разделе «Портфолио».
                          </p>
                          <Link
                            href="/portfolio"
                            className="mt-4 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-accent transition hover:gap-2.5"
                          >
                            Смотреть портфолио
                            <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    )}
                  </Reveal>
                </div>
              </div>
            </section>
          );
        })}

        {/* Цены */}
        <section id="ceny" className="container scroll-mt-24">
          <SectionHeading
            eyebrow="Цены"
            title="Сколько стоит вышивка"
            description="Ориентир — небольшая простая вышивка 10 × 10 см (имя, дата или небольшой логотип), для позиции «Кепка» — 10 × 6 см по размеру передней панели. Точная стоимость зависит от размера рисунка и его сложности — её посчитает конструктор заказа."
          />
          <Reveal className="mt-8">
            <div className="surface-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <caption className="sr-only">
                    Цены на машинную вышивку и пошив изделий — ориентировочные значения «от»
                  </caption>
                  <thead className="border-b border-line bg-surface-2/60 text-xs uppercase tracking-[0.12em] text-muted">
                    <tr>
                      <th scope="col" className="px-4 py-3.5 font-semibold sm:px-6">
                        Изделие
                      </th>
                      <th scope="col" className="px-4 py-3.5 text-right font-semibold sm:px-6">
                        На своём изделии
                      </th>
                      <th scope="col" className="px-4 py-3.5 text-right font-semibold sm:px-6">
                        С пошивом под ключ
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {priceRows.map((row, index) => (
                      <tr key={row.type} className={cn(index > 0 && "border-t border-line")}>
                        <th scope="row" className="px-4 py-3.5 font-medium text-fg sm:px-6">
                          {row.label}
                        </th>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right font-display font-bold tabular-nums text-fg sm:px-6">
                          от {formatPrice(row.ownFrom)}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right font-display font-bold tabular-nums text-fg sm:px-6">
                          {row.sewFrom !== null ? (
                            <>от {formatPrice(row.sewFrom)}</>
                          ) : (
                            <span className="font-sans text-xs font-medium text-muted">по запросу</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-col gap-3 border-t border-line bg-surface-2/40 px-4 py-4 text-xs leading-relaxed text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <p className="max-w-2xl">
                  Расчёт для простой вышивки 10 × 10 см (для позиции «Кепка» — 10 × 6 см), без
                  наценки за срочность. Сложный рисунок считается с коэффициентом, крупная вышивка —
                  по площади. Цены предварительные и не являются публичной офертой.
                </p>
                <Link
                  href="/kalkulyator"
                  className="inline-flex min-h-11 shrink-0 items-center gap-1.5 font-semibold text-primary transition hover:gap-2.5 dark:text-accent"
                >
                  Рассчитать точнее
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>
        </section>

        {/* Сроки изготовления */}
        <section className="container">
          <SectionHeading
            eyebrow="Сроки"
            title="Сколько времени занимает заказ"
            description="Это сроки для приоритетного заказа — его можно выбрать в конструкторе заказа, я возьму его вне очереди, а наценка сразу войдёт в расчёт. Обычные заказы выполняю в порядке очереди; точную дату назову после согласования макета."
          />
          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {TERMS.map((term, index) => {
              const Icon = term.icon;
              return (
                <Reveal key={term.title} delay={index * 0.07} className="h-full">
                  <div className="surface-card h-full p-6">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent text-[#141414]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-bold text-fg">{term.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{term.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>

        {/* Дополнительные возможности */}
        <section className="container">
          <div className="grid gap-4 sm:grid-cols-3">
            {EXTRAS.map((extra, index) => {
              const Icon = extra.icon;
              return (
                <Reveal key={extra.title} delay={index * 0.07} className="h-full">
                  <div className="surface-card h-full p-6">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-bold text-fg">{extra.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{extra.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </section>
      </div>

      <CtaBand
        className="pt-0"
        title="Не знаете, с чего начать? Это нормально"
        description="Напишите пару слов об идее — подскажу, какое изделие подойдёт, где лучше разместить вышивку и сколько это будет стоить."
      />
    </>
  );
}
