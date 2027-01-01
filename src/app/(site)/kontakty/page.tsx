import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Clock, MapPin, Navigation, Phone } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { CtaBand } from "@/components/ui/CtaBand";
import { SocialLinks } from "@/components/ui/SocialLinks";
import { buttonVariants } from "@/components/ui/Button";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

const title = "Контакты — студия «Своя история» в Чите";
const description =
  "Контакты студии машинной вышивки «Своя история»: Чита, ТЦ «Фестиваль», ул. Костюшко-Григоровича, 44, 2 этаж, бутик 55. Телефон +7 964 465-33-00, пн–пт 10:00–18:00.";

export const metadata: Metadata = {
  // Заголовок уже содержит название студии, поэтому не даём шаблону дописать его второй раз.
  title: { absolute: title },
  description,
  alternates: { canonical: "/kontakty" },
  openGraph: {
    title,
    description,
    url: "/kontakty",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Контакты студии «Своя история»" }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-image.jpg"],
  },
};

const TWO_GIS_URL = "https://2gis.ru/chita/firm/70000001052379539";

export default function ContactsPage() {
  return (
    <>
      <PageHeader
        eyebrow="Контакты"
        title={
          <>
            Приходите в гости или <span className="text-gradient">напишите мне</span>
          </>
        }
        description="Студия находится в центре Читы, в ТЦ «Фестиваль». Можно прийти без записи в рабочие часы — покажу образцы и ткани, помогу с идеей и макетом."
      />

      <section className="container py-10 sm:py-14">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[0.95fr_1.25fr] lg:gap-8">
          {/* Контактные данные */}
          <div className="space-y-4">
            <Reveal>
              <div className="surface-card p-6">
                <div className="flex items-start gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent text-[#141414]">
                    <Phone className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Телефон</p>
                    <a
                      href={siteConfig.phoneHref}
                      className="mt-1 block font-display text-2xl font-bold text-fg transition hover:text-primary dark:hover:text-accent"
                    >
                      {siteConfig.phone}
                    </a>
                    <p className="mt-1 text-sm text-muted">
                      Звонки — в рабочие часы. Написать мне также можно в MAX или во ВКонтакте.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <a href={siteConfig.phoneHref} className={buttonVariants({ size: "sm" })}>
                        Позвонить
                      </a>
                      <a
                        href={siteConfig.socials.vk.chatUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonVariants({ size: "sm", variant: "outline" })}
                      >
                        Написать во ВКонтакте
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.06}>
              <div className="surface-card p-6">
                <div className="flex items-start gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent">
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Адрес</p>
                    <p className="mt-1 font-display text-lg font-bold leading-snug text-fg">
                      {siteConfig.address.mall}, {siteConfig.address.floor}
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      {siteConfig.address.street}, {siteConfig.address.city},{" "}
                      {siteConfig.address.postalCode}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <a
                        href={siteConfig.map.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonVariants({ size: "sm", variant: "outline" })}
                      >
                        Яндекс Карты
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                      <a
                        href={TWO_GIS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonVariants({ size: "sm", variant: "outline" })}
                      >
                        2ГИС
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.12}>
              <div className="surface-card p-6">
                <div className="flex items-start gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary dark:bg-accent/10 dark:text-accent">
                    <Clock className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Часы работы</p>
                    <p className="mt-1 font-display text-lg font-bold text-fg">{siteConfig.hours.detailed}</p>
                    <p className="mt-1 text-sm text-muted">{siteConfig.hours.note}</p>
                  </div>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.18}>
              <div className="surface-card p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">Я в соцсетях</p>
                <p className="mt-1 text-sm leading-relaxed text-muted">
                  Пишите в удобный мессенджер или соцсеть — покажу свежие работы и отвечу на вопросы.
                </p>
                <SocialLinks variant="pill" className="mt-4" />
              </div>
            </Reveal>
          </div>

          {/* Карта */}
          <Reveal delay={0.1}>
            <div className="surface-card flex h-full flex-col overflow-hidden">
              <div className="relative min-h-[340px] flex-1 bg-surface-2 sm:min-h-[440px]">
                <iframe
                  src={siteConfig.map.embedUrl}
                  title="Студия «Своя история» на карте Читы"
                  className="absolute inset-0 h-full w-full border-0"
                  loading="lazy"
                  allowFullScreen
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
              <div className="grid gap-4 border-t border-line p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent text-[#141414]">
                    <Navigation className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-base font-bold text-fg">Как меня найти</h2>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      ТЦ «Фестиваль», 2 этаж, бутик 55. От входа в торговый центр — на второй этаж,
                      ориентир — вывеска «Своя история».
                    </p>
                  </div>
                </div>
                <a
                  href={`https://yandex.ru/maps/?rtext=~${siteConfig.address.coords.lat},${siteConfig.address.coords.lon}&rtt=auto`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(
                    buttonVariants({ size: "md", variant: "secondary" }),
                    "h-auto min-h-12 w-full whitespace-normal py-2.5 text-center leading-tight sm:h-12 sm:w-auto sm:whitespace-nowrap sm:py-0",
                  )}
                >
                  Маршрут в Яндекс Картах
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </Reveal>
        </div>

        <Reveal className="mt-8 text-center text-sm text-muted">
          Не знаете точно, что нужно?{" "}
          <Link
            href="/kalkulyator"
            className="inline-flex min-h-11 items-center align-middle font-semibold text-primary underline-offset-4 hover:underline dark:text-accent"
          >
            Рассчитайте стоимость заказа
          </Link>{" "}
          или{" "}
          <Link
            href="/faq"
            className="inline-flex min-h-11 items-center align-middle font-semibold text-primary underline-offset-4 hover:underline dark:text-accent"
          >
            загляните в FAQ
          </Link>
          .
        </Reveal>
      </section>

      <CtaBand
        className="pt-4"
        title="Удобнее написать? Я на связи"
        description="Опишите идею в двух словах и приложите фото или референс — подскажу, как лучше сделать, и сориентирую по цене."
      />
    </>
  );
}
