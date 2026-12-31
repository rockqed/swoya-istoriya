import Link from "next/link";
import { Clock, MapPin, Phone } from "lucide-react";
import { FOOTER_LINKS } from "@/config/nav";
import { siteConfig } from "@/config/site";
import { Logo } from "./Logo";
import { FooterYear } from "./FooterYear";
import { SocialLinks } from "@/components/ui/SocialLinks";

const SERVICE_LINKS = [
  { href: "/uslugi#vyshivka", label: "Вышивка на изделиях" },
  { href: "/uslugi#korporativ", label: "Корпоративная вышивка и мерч" },
  { href: "/uslugi#poshiv", label: "Пошив изделий и ткани" },
  { href: "/portfolio", label: "Портфолио работ" },
  { href: "/kalkulyator", label: "Калькулятор стоимости" },
];

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-line bg-surface/40">
      <div className="container py-12 lg:py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.85fr_1fr_1.15fr] lg:gap-8">
          <div className="max-w-sm">
            <Logo />
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Студия машинной вышивки в Чите. Вышиваю на ваших вещах, создаю корпоративный мерч,
              шью и подбираю ткани — чтобы у каждой вещи была своя история.
            </p>
            <SocialLinks className="mt-5" />
          </div>

          <nav aria-label="Разделы сайта">
            <h2 className="font-display text-sm font-bold uppercase tracking-[0.14em] text-fg">Разделы</h2>
            <ul className="mt-4 space-y-1">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-[36px] items-center text-sm text-muted transition hover:text-primary dark:hover:text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Услуги">
            <h2 className="font-display text-sm font-bold uppercase tracking-[0.14em] text-fg">Услуги</h2>
            <ul className="mt-4 space-y-1">
              {SERVICE_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-[36px] items-center text-sm text-muted transition hover:text-primary dark:hover:text-accent"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="font-display text-sm font-bold uppercase tracking-[0.14em] text-fg">Контакты</h2>
            <ul className="mt-4 space-y-3.5 text-sm">
              <li>
                <a
                  href={siteConfig.phoneHref}
                  className="inline-flex items-center gap-2.5 font-display text-lg font-bold text-fg transition hover:text-primary dark:hover:text-accent"
                >
                  <Phone className="h-4 w-4 shrink-0 text-primary dark:text-accent" aria-hidden="true" />
                  {siteConfig.phone}
                </a>
              </li>
              <li className="flex items-start gap-2.5 text-muted">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary dark:text-accent" aria-hidden="true" />
                <span>
                  {siteConfig.address.mall}, {siteConfig.address.floor}
                  <br />
                  {siteConfig.address.street}, {siteConfig.address.city}
                </span>
              </li>
              <li className="flex items-start gap-2.5 text-muted">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary dark:text-accent" aria-hidden="true" />
                <span>
                  {siteConfig.hours.short}
                  <br />
                  <span className="text-xs">{siteConfig.hours.note}</span>
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="container flex flex-col items-start gap-2 py-5 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © <FooterYear initial={year} /> Своя история. Чита.
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>Машинная вышивка и пошив изделий</span>
            <Link href="/admin/login" className="transition hover:text-primary dark:hover:text-accent">
              Панель управления
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
