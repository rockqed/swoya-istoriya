"use client";

import Link from "next/link";
import { ArrowRight, HelpCircle, MapPin, Phone } from "lucide-react";
import { PageHeader } from "@/components/ui/PageHeader";
import { SocialIcon } from "@/components/ui/SocialIcons";
import { Reveal } from "@/components/ui/Reveal";
import { Accordion } from "@/components/ui/Accordion";
import { CtaBand } from "@/components/ui/CtaBand";
import { buttonVariants } from "@/components/ui/Button";
import { useData } from "@/components/providers/DataProvider";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

export function FaqView() {
  const { faq } = useData();

  return (
    <>
      <PageHeader
        eyebrow="Вопросы и ответы"
        title={
          <>
            Коротко о том, как <span className="text-gradient">всё устроено</span>
          </>
        }
        description="Собрала ответы на вопросы, которые задают чаще всего. Если не нашли свой — позвоните или напишите во ВКонтакте: с радостью подскажу."
      />

      <section className="container py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr] lg:gap-10">
          <Reveal>
            <Accordion items={faq} defaultOpenId={faq[0]?.id ?? null} />
          </Reveal>

          <Reveal delay={0.1}>
            <aside className="surface-card sticky top-24 p-6 sm:p-7">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-accent text-[#141414]">
                <HelpCircle className="h-6 w-6" aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-display text-xl font-bold text-fg">Не нашли ответ?</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Задайте вопрос в удобном канале — обычно отвечаю в течение рабочего дня.
              </p>
              <div className="mt-5 flex flex-col gap-2.5">
                <a
                  href={siteConfig.socials.vk.chatUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={cn(buttonVariants({ variant: "secondary", size: "md" }), "w-full")}
                >
                  <SocialIcon id="vk" className="h-4 w-4" />
                  Написать во ВКонтакте
                </a>
                <a href={siteConfig.phoneHref} className={cn(buttonVariants({ variant: "outline", size: "md" }), "w-full")}>
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  {siteConfig.phone}
                </a>
              </div>
              <ul className="mt-6 space-y-3 border-t border-line pt-5 text-sm text-muted">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary dark:text-accent" aria-hidden="true" />
                  <span>
                    {siteConfig.address.mall}, {siteConfig.address.floor}
                    <br />
                    {siteConfig.address.street}
                  </span>
                </li>
                <li className="text-sm">
                  {siteConfig.hours.detailed}
                  <br />
                  <span className="text-xs">{siteConfig.hours.note}</span>
                </li>
              </ul>
              <Link
                href="/kontakty"
                className="mt-5 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-primary transition hover:gap-2.5 dark:text-accent"
              >
                Все контакты и карта
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </aside>
          </Reveal>
        </div>
      </section>

      <CtaBand title="Остались вопросы по вашему заказу?" className="pt-4" />
    </>
  );
}
