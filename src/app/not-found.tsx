import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { buttonVariants } from "@/components/ui/Button";
import { NAV_LINKS } from "@/config/nav";

export const metadata: Metadata = {
  title: { absolute: "Страница не найдена — Своя история" },
  description: "Такой страницы нет. Вернитесь на главную сайта студии машинной вышивки «Своя история».",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-bg">
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="bg-grid mask-fade absolute inset-0 opacity-50" />
        <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-primary/25 blur-[110px]" />
        <div className="absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-accent/20 blur-[110px]" />
      </div>

      <header className="container relative py-5">
        <Logo />
      </header>

      <main className="container relative flex flex-1 flex-col items-center justify-center py-10 text-center sm:py-16">
        <span className="eyebrow">
          <span className="h-1.5 w-1.5 rounded-full bg-accent-600 dark:bg-accent" aria-hidden="true" />
          Ошибка 404
        </span>
        <p className="text-gradient mt-4 font-display text-[5.5rem] font-bold leading-none sm:text-[9rem]">
          404
        </p>
        <h1 className="mt-4 max-w-2xl font-display text-2xl font-bold leading-tight text-fg sm:text-4xl">
          Такой страницы нет — но своя история обязательно найдётся
        </h1>
        <p className="mt-4 max-w-xl text-base leading-relaxed text-muted">
          Возможно, ссылка устарела или в адресе закралась опечатка. Начните с главной или загляните
          в услуги — расскажу, что можно вышить.
        </p>

        <div className="mt-7 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          <Link href="/" className={buttonVariants({ size: "lg" })}>
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            На главную
          </Link>
          <Link href="/portfolio" className={buttonVariants({ size: "lg", variant: "outline" })}>
            Смотреть портфолио
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>

        <nav aria-label="Разделы сайта" className="mt-10 flex max-w-2xl flex-wrap justify-center gap-2">
          {NAV_LINKS.filter((link) => link.href !== "/").map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="inline-flex h-11 items-center rounded-full border border-line bg-surface/60 px-4 text-sm font-medium text-muted transition hover:border-primary/40 hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary dark:hover:border-accent/40 dark:focus-visible:ring-accent"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </main>
    </div>
  );
}
