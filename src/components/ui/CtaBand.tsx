import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/ui/Reveal";
import { SocialIcon } from "@/components/ui/SocialIcons";
import { buttonVariants } from "@/components/ui/Button";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";

interface CtaBandProps {
  eyebrow?: string;
  title: string;
  description?: string;
  className?: string;
}

/** Общий призыв к действию внизу страниц: калькулятор + ВКонтакте + телефон. */
export function CtaBand({
  eyebrow = "Начните свою историю",
  title,
  description = "Посчитайте предварительную стоимость в калькуляторе или напишите мне во ВКонтакте — подскажу по макету, тканям и срокам.",
  className,
}: CtaBandProps) {
  return (
    <section className={cn("container pb-16 pt-4 sm:pb-20 lg:pb-24", className)}>
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-primary-700 via-primary-600 to-[#3F1370] px-6 py-10 text-white shadow-glow sm:rounded-[2.5rem] sm:px-10 sm:py-14 lg:px-14">
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            <div className="bg-dots absolute inset-0 opacity-[0.12]" />
            <div className="absolute -right-16 -top-16 h-72 w-72 rounded-full bg-accent/30 blur-[90px]" />
            <div className="absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-[#F3A3BF]/20 blur-[90px]" />
          </div>
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.35fr_1fr]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/90">
                <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
                {eyebrow}
              </span>
              <h2 className="mt-4 font-display text-3xl font-bold leading-[1.12] sm:text-4xl">{title}</h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-white/80">{description}</p>
            </div>
            <div className="flex flex-col gap-3">
              <Link href="/kalkulyator" className={buttonVariants({ size: "lg", className: "w-full" })}>
                Рассчитать заказ
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <a
                href={siteConfig.socials.vk.chatUrl}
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
    </section>
  );
}
