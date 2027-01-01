export const NAV_LINKS = [
  { href: "/", label: "Главная" },
  { href: "/uslugi", label: "Услуги" },
  { href: "/portfolio", label: "Портфолио" },
  { href: "/kalkulyator", label: "Конструктор заказа" },
  { href: "/o-nas", label: "О нас" },
  { href: "/faq", label: "FAQ" },
  { href: "/kontakty", label: "Контакты" },
] as const;

export const FOOTER_LINKS = [
  ...NAV_LINKS,
  { href: "/otzyvy", label: "Отзывы" },
] as const;

export function normalizePath(pathname: string | null | undefined): string {
  if (!pathname) return "/";
  const clean = pathname.replace(/\/+$/, "");
  return clean === "" ? "/" : clean;
}

export function isActivePath(pathname: string | null | undefined, href: string): boolean {
  const clean = normalizePath(pathname);
  if (href === "/") return clean === "/";
  return clean === href || clean.startsWith(`${href}/`);
}
