import type { Metadata } from "next";
import { UslugiView } from "@/components/pages/UslugiView";

const title = "Машинная вышивка в Чите: цены, услуги и пошив";
const description =
  "Машинная вышивка в Чите: имена и даты на халатах и полотенцах, логотипы на корпоративной одежде, пошив изделий под вышивку. Цены от 800 ₽ — таблица и конструктор заказа в студии «Своя история».";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/uslugi" },
  openGraph: {
    title: `${title} — Своя история`,
    description,
    url: "/uslugi",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Услуги студии «Своя история»" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} — Своя история`,
    description,
    images: ["/og-image.jpg"],
  },
};

export default function UslugiPage() {
  return <UslugiView />;
}
