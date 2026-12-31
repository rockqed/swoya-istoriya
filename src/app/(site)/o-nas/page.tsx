import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, Heart, Lightbulb, MessageSquareText, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { CtaBand } from "@/components/ui/CtaBand";
import { buttonVariants } from "@/components/ui/Button";
import { siteConfig } from "@/config/site";
import { withBase } from "@/lib/utils";

const title = "О студии «Своя история» — машинная вышивка в Чите";
const description =
  "История студии «Своя история»: основатель и мастер Ирина, 10 лет опыта в машинной вышивке, более 3000 выполненных работ. Как строится работа — от макета до готовой вещи.";

export const metadata: Metadata = {
  // Заголовок уже содержит название студии, поэтому не даём шаблону дописать его второй раз.
  title: { absolute: title },
  description,
  alternates: { canonical: "/o-nas" },
  openGraph: {
    title,
    description,
    url: "/o-nas",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "О студии «Своя история»" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-image.jpg"],
  },
};

const TIMELINE = [
  {
    year: "2016",
    title: "Первая вышивальная машина",
    text: "Студия началась с небольшого рабочего места и первых именных заказов для друзей и знакомых.",
  },
  {
    year: "2021",
    title: "Переезд в ТЦ «Фестиваль»",
    text: "У студии появилось своё место, где можно вживую посмотреть ткани, нитки и готовые работы.",
  },
  {
    year: "2023",
    title: "Пошив и подбор тканей",
    text: "К вышивке добавились пошив изделий и помощь с выбором ткани — теперь заказ можно получить «под ключ».",
  },
  {
    year: "Сегодня",
    title: "Более 3000 работ",
    text: "Ирина вышивает для частных клиентов, компаний и мастеров по всей России — и всё так же внимательна к деталям.",
  },
];

const VALUES = [
  {
    icon: Sparkles,
    title: "Внимание к деталям",
    text: "Проверяю каждую строчку, прежде чем отдать заказ. Аккуратная вышивка — моя визитная карточка.",
  },
  {
    icon: MessageSquareText,
    title: "Понятный процесс",
    text: "Показываю макет до начала работы и честно говорю о сроках. Вы всегда знаете, на каком этапе заказ.",
  },
  {
    icon: Heart,
    title: "С душой к каждой вещи",
    text: "За каждой работой стоит чья-то история: подарок, память, важное событие. Отношусь к ней бережно.",
  },
];

export default function AboutPage() {
  return (
    <>
      <PageHeader
        eyebrow="О студии"
        title={
          <>
            Вышиваю вещи, у которых <span className="text-gradient">своя история</span>
          </>
        }
        description="«Своя история» — студия машинной вышивки в Чите. Уже 10 лет я превращаю обычные вещи в личные и памятные: вышиваю имена, даты и логотипы, подбираю ткани и шью изделия. В студии я одна — от первого сообщения до последней строчки заказ ведёт один мастер."
      />

      {/* Основатель */}
      <section className="container py-12 sm:py-16 lg:py-20">
        <div className="grid items-center gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-14">
          <Reveal>
            <figure className="relative mx-auto w-full max-w-[420px]">
              {/* Заглушка под фото Ирины: замените на реальное фото (например, /images/irina.jpg) */}
              <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-line bg-gradient-to-br from-primary-700 via-primary-600 to-[#2A0F4A] shadow-glow">
                <div className="bg-dots absolute inset-0 opacity-20" aria-hidden="true" />
                <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-accent/30 blur-[70px]" aria-hidden="true" />
                <img
                  src={withBase("/logo.svg")}
                  alt=""
                  className="absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 opacity-25"
                  aria-hidden="true"
                />
                <span className="absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 font-display text-[7rem] font-bold leading-none text-white/90">
                  И
                </span>
                <figcaption className="absolute inset-x-4 bottom-4 rounded-2xl border border-white/15 bg-black/35 px-5 py-4 text-white backdrop-blur-md">
                  <span className="block font-display text-lg font-bold">Ирина</span>
                  <span className="mt-0.5 block text-sm text-white/80">основатель и мастер студии «Своя история»</span>
                </figcaption>
              </div>
            </figure>
          </Reveal>

          <Reveal delay={0.1}>
            <span className="eyebrow">Основатель студии</span>
            <h2 className="mt-4 font-display text-3xl font-bold leading-[1.12] text-fg sm:text-4xl">
              Ирина — человек, который вышивает ваши истории
            </h2>
            <div className="mt-5 space-y-4 text-[15px] leading-relaxed text-muted sm:text-base">
              <p>
                Студия «Своя история» началась с простого желания делать вещи, которые приятно дарить.
                Первые заказы — именные халаты и полотенца для близких — быстро переросли в
                полноценную студию машинной вышивки в центре Читы.
              </p>
              <p>
                Сегодня я сама создаю подарки, корпоративный мерч и изделия на заказ: отвечаю на
                сообщения, продумываю макет, подбираю нитки и ткани и слежу за качеством каждой
                строчки. Вы всегда общаетесь напрямую со мной, без менеджеров и посредников. За 10
                лет через мои руки прошло более 3000 вещей — от детских толстовок до партий формы
                для компаний.
              </p>
              <p>
                Я верю, что вышивка — это не просто украшение. Это способ сказать «я помню», «я
                рядом», «мы вместе». Поэтому к каждой работе отношусь как к личной истории.
              </p>
            </div>
            <div className="mt-7 grid gap-3 sm:grid-cols-3">
              {[
                { value: siteConfig.stats.experience, label: "в машинной вышивке" },
                { value: siteConfig.stats.works, label: "выполненных работ" },
                { value: siteConfig.stats.delivery, label: "доставка по России" },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl border border-line bg-surface/70 px-4 py-4">
                  <p className="font-display text-2xl font-bold text-primary dark:text-accent">{stat.value}</p>
                  <p className="mt-1 text-xs leading-snug text-muted">{stat.label}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* История */}
      <section className="border-y border-line bg-surface/40 py-16 sm:py-20">
        <div className="container">
          <SectionHeading
            eyebrow="История студии"
            title="Как всё начиналось"
            description="Несколько этапов, которые привели «Свою историю» к тому, что есть сегодня."
          />
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
            {TIMELINE.map((item, index) => (
              <li key={item.year} className="h-full">
                <Reveal delay={index * 0.07} className="h-full">
                  <div className="relative flex h-full flex-col rounded-3xl border border-line bg-bg p-6">
                    <span className="inline-flex w-fit items-center rounded-full bg-accent px-3 py-1 font-display text-sm font-bold text-[#141414]">
                      {item.year}
                    </span>
                    <h3 className="mt-4 font-display text-lg font-bold text-fg">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{item.text}</p>
                    <span className="mt-5 font-display text-4xl font-bold leading-none text-primary/10 dark:text-accent/15" aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Принципы */}
      <section className="pb-4">
        <div className="container">
          <SectionHeading eyebrow="Мои принципы" title="То, на чём держится моя работа" align="center" />
          <div className="mt-10 grid gap-4 sm:grid-cols-3 lg:gap-5">
            {VALUES.map((value, index) => {
              const Icon = value.icon;
              return (
                <Reveal key={value.title} delay={index * 0.07} className="h-full">
                  <div className="surface-card h-full p-6">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary text-white">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-4 font-display text-lg font-bold text-fg">{value.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">{value.text}</p>
                  </div>
                </Reveal>
              );
            })}
          </div>

          <Reveal className="mt-10 flex flex-col items-start justify-between gap-5 rounded-3xl border border-line bg-surface/70 p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent text-[#141414]">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h3 className="font-display text-lg font-bold text-fg">Заходите в гости в ТЦ «Фестиваль»</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  {siteConfig.address.floor}, {siteConfig.address.street}, {siteConfig.address.city}.{" "}
                  {siteConfig.hours.detailed}, {siteConfig.hours.note.toLowerCase()}.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Link href="/kontakty" className={buttonVariants({ size: "md" })}>
                Как добраться
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link href="/portfolio" className={buttonVariants({ size: "md", variant: "outline" })}>
                Портфолио
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand
        title="Хотите, чтобы у вашей вещи была своя история?"
        description="Расскажите, что хотите вышить или сшить. Подскажу лучшее решение и посчитаю стоимость."
      />
    </>
  );
}
