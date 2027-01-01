"use client";

import Link from "next/link";
import { MessagesSquare, Quote, Star } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Reveal } from "@/components/ui/Reveal";
import { CtaBand } from "@/components/ui/CtaBand";
import { buttonVariants } from "@/components/ui/Button";
import { useData } from "@/components/providers/DataProvider";
import { siteConfig } from "@/config/site";
import { formatDate } from "@/lib/utils";

const TWO_GIS_URL = "https://2gis.ru/chita/firm/70000001052379539";

function Stars({ rating }: { rating: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" role="img" aria-label={`Оценка ${rating} из 5`}>
      {[1, 2, 3, 4, 5].map((value) => (
        <Star
          key={value}
          className={
            value <= rating
              ? "h-4 w-4 fill-accent text-accent"
              : "h-4 w-4 text-line"
          }
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

export function ReviewsView() {
  const { reviews } = useData();

  return (
    <>
      <PageHeader
        eyebrow="Отзывы"
        title={
          <>
            Отзывы <span className="text-gradient">моих клиентов</span>
          </>
        }
        description="Здесь я собираю тёплые слова людей, которым довелось создать свою историю вместе со мной."
      />

      <section className="container py-10 sm:py-14">
        {reviews.length === 0 ? (
          <Reveal>
            <div className="surface-card relative overflow-hidden px-6 py-12 text-center sm:px-10 sm:py-16">
              <div className="pointer-events-none absolute inset-0" aria-hidden="true">
                <div className="bg-dots absolute inset-0 opacity-40" />
                <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-primary/15 blur-[80px] dark:bg-primary/25" />
                <div className="absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-accent/20 blur-[80px]" />
              </div>
              <div className="relative mx-auto max-w-2xl">
                <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-accent text-[#141414] shadow-lime">
                  <MessagesSquare className="h-7 w-7" aria-hidden="true" />
                </span>
                <h2 className="mt-6 font-display text-2xl font-bold text-fg sm:text-3xl">
                  Здесь скоро появятся отзывы
                </h2>
                <p className="mt-3 text-base leading-relaxed text-muted">
                  Я готовлю этот раздел: собираю отзывы клиентов с Яндекс Карт, 2ГИС и ВКонтакте,
                  чтобы каждый мог узнать о студии из первых уст. А пока загляните в портфолио или
                  напишите мне — с радостью помогу с вашим заказом.
                </p>
                <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                  <a
                    href={siteConfig.map.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonVariants({ size: "md" })}
                  >
                    Я на Яндекс Картах
                  </a>
                  <Link href="/portfolio" className={buttonVariants({ size: "md", variant: "outline" })}>
                    Посмотреть работы
                  </Link>
                </div>
                <p className="mt-6 inline-flex items-center gap-2 text-xs text-muted">
                  <Quote className="h-3.5 w-3.5" aria-hidden="true" />
                  Раздел наполняется — заглядывайте позже
                </p>
              </div>
            </div>
          </Reveal>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {reviews.map((review, index) => (
                <Reveal key={review.id} delay={Math.min(index * 0.06, 0.3)} className="h-full">
                  <figure className="surface-card flex h-full flex-col p-6">
                    <Quote className="h-6 w-6 text-primary/40 dark:text-accent/50" aria-hidden="true" />
                    <blockquote className="mt-3 flex-1 whitespace-pre-line text-[15px] leading-relaxed text-fg/90">
                      {review.text}
                    </blockquote>
                    <figcaption className="mt-5 border-t border-line pt-4">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-display text-base font-bold text-fg">{review.author}</span>
                        <Stars rating={review.rating} />
                      </div>
                      <p className="mt-1 text-xs text-muted">
                        {review.source}
                        {review.created_at ? ` · ${formatDate(review.created_at)}` : ""}
                      </p>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <a
                href={siteConfig.map.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ size: "md", variant: "outline" })}
              >
                Я на Яндекс Картах
              </a>
              <a
                href={TWO_GIS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={buttonVariants({ size: "md", variant: "outline" })}
              >
                Я в 2ГИС
              </a>
            </div>
          </>
        )}
      </section>

      <CtaBand
        className="pt-4"
        title="Хотите, чтобы следующий отзыв был о вашем заказе?"
        description="Начните с небольшой идеи — а я подскажу, как её воплотить в вышивке."
      />
    </>
  );
}
