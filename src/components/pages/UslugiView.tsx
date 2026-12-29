"use client";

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
import { CtaBand } from "@/components/ui/CtaBand";
import { buttonVariants } from "@/components/ui/Button";
import { useData } from "@/components/providers/DataProvider";
import { siteConfig } from "@/config/site";
import { cn, withBase } from "@/lib/utils";
import type { Category, PortfolioItem } from "@/types";

interface ServiceSection {
  id: string;
  icon: typeof Shirt;
  kicker: string;
  title: string;
  lead: string;
  paragraphs: string[];
  bullets: string[];
  categories: Category[];
  fallbackImages: string[];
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
      "Вышиваем имена, даты, короткие фразы и небольшие сюжеты на халатах, полотенцах, худи, футболках, детских вещах, подушках и метриках. Можно принести своё изделие или выбрать готовое у нас.",
      "Перед работой показываем макет: размер, шрифт, цвета ниток и место вышивки. Так вы точно знаете, как будет выглядеть готовая вещь.",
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
    fallbackImages: ["/demo/robe.webp", "/demo/metric.webp", "/demo/kids_sweatshirt.webp", "/demo/bunny_towel.webp"],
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
      "Брендируем футболки, поло, худи, свитшоты, фартуки и кепки. Вышивка выглядит дороже печати, не выцветает и выдерживает частые стирки — идеально для формы, униформы и подарков сотрудникам.",
      "Работаем с компаниями, кофейнями, автопарками и организаторами мероприятий. Поможем с макетом логотипа под вышивку и подберём изделия под бюджет.",
    ],
    bullets: [
      "Вышивка логотипа на груди, спине и рукавах",
      "Партии от одного изделия — без минимального тиража",
      "Шевроны, нашивки и именные бейджи для персонала",
      "Фартуки и форма для кофеен, салонов и мастерских",
      "Отсрочка и документы для юридических лиц — по договорённости",
    ],
    categories: ["logos", "aprons", "tshirts", "hoodies", "shoppers"],
    fallbackImages: ["/demo/tshirts_team.webp", "/demo/polo_corporate.webp", "/demo/hoodie_corporate.webp", "/demo/apron_cafe.webp"],
    primaryCta: { href: "/kalkulyator", label: "Рассчитать заказ" },
    secondaryCta: { href: siteConfig.phoneHref, label: "Обсудить по телефону", external: true },
    accent: "accent",
  },
  {
    id: "poshiv",
    icon: Scissors,
    kicker: "Когда нужной вещи нет под рукой",
    title: "Пошив изделий и ткани",
    lead: "Подберём ткань и сошьём изделие специально под вашу вышивку.",
    paragraphs: [
      "Не обязательно искать готовое изделие в магазинах: мы поможем выбрать ткань, фурнитуру и цвет, а затем сошьём вещь под нужный размер и размещение вышивки.",
      "Пошив можно добавить прямо в калькуляторе — выберите пункт «Нужен пошив», и стоимость сразу появится в расчёте. Если изделие нестандартное, итоговую цену уточним после обсуждения.",
    ],
    bullets: [
      "Халаты, фартуки и домашний текстиль",
      "Подушки, чехлы и аксессуары для авто",
      "Подбор ткани, ниток и фурнитуры в тон",
      "Индивидуальный размер и посадка",
      "Готовое изделие сразу с вышивкой — забирайте и дарите",
    ],
    categories: ["robes", "aprons", "pillows", "towels", "paired", "shoppers"],
    fallbackImages: ["/demo/apron_cafe.webp", "/demo/robe.webp", "/demo/car_headrest.webp", "/demo/towel.webp"],
    primaryCta: { href: "/kalkulyator", label: "Рассчитать с пошивом" },
    secondaryCta: { href: siteConfig.phoneHref, label: "Позвонить в студию", external: true },
    accent: "primary",
  },
];

const EXTRAS = [
  {
    icon: Sparkles,
    title: "Разработка макета",
    text: "Соберём композицию из вашей идеи, референса или логотипа и покажем, как она ляжет на изделие.",
  },
  {
    icon: Shirt,
    title: "Своё изделие",
    text: "Приносите свою вещь — проверим ткань, подберём стабилизатор и расположение вышивки.",
  },
  {
    icon: Send,
    title: "Доставка по России",
    text: "Отправим готовый заказ в другой город удобной службой доставки. Стоимость уточним заранее.",
  },
];

function pickGallery(items: PortfolioItem[], categories: Category[], fallback: string[]): { url: string; title: string }[] {
  const found = items
    .filter((item) => categories.includes(item.category))
    .slice(0, 4)
    .map((item) => ({ url: item.image_url, title: item.title }));
  if (found.length >= 4) return found;
  const extra = fallback
    .filter((url) => !found.some((f) => f.url === url))
    .slice(0, 4 - found.length)
    .map((url) => ({ url, title: "Пример работы студии «Своя история»" }));
  return [...found, ...extra];
}

export function UslugiView() {
  const { portfolio } = useData();

  return (
    <>
      <PageHeader
        eyebrow="Услуги"
        title={
          <>
            Вышивка, мерч и пошив — <span className="text-gradient">в одном месте</span>
          </>
        }
        description="Студия «Своя история» в Чите помогает превратить вещь в подарок с историей: вышиваем на ваших изделиях, создаём корпоративный мерч и шьём изделия под вышивку."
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
        </nav>
      </PageHeader>

      <div className="space-y-16 py-12 sm:space-y-20 sm:py-16 lg:space-y-24 lg:py-20">
        {SECTIONS.map((section, index) => {
          const Icon = section.icon;
          const gallery = pickGallery(portfolio, section.categories, section.fallbackImages);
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
                  </Reveal>
                </div>
              </div>
            </section>
          );
        })}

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
        description="Напишите пару слов об идее — подскажем, какое изделие подойдёт, где лучше разместить вышивку и сколько это будет стоить."
      />
    </>
  );
}
