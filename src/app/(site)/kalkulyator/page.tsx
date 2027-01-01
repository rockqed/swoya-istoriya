import type { Metadata } from "next";
import { CalculatorView } from "@/components/calculator/CalculatorView";

const title = "Конструктор заказа на вышивку — рассчитать стоимость онлайн";
const description =
  "Соберите заказ на машинную вышивку в Чите: выберите изделие, размер, место и срочность — конструктор заказа покажет предварительный диапазон цены, рассчитает стоимость по формуле и сформирует готовый текст заказа.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/kalkulyator" },
  openGraph: {
    title: `${title} — Своя история`,
    description,
    url: "/kalkulyator",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Конструктор заказа на вышивку — Своя история" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} — Своя история`,
    description,
    images: ["/og-image.jpg"],
  },
};

export default function CalculatorPage() {
  return <CalculatorView />;
}
