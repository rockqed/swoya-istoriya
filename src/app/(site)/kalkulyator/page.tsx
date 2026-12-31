import type { Metadata } from "next";
import { CalculatorView } from "@/components/calculator/CalculatorView";

const title = "Калькулятор стоимости вышивки и пошива";
const description =
  "Рассчитайте стоимость машинной вышивки онлайн: выберите изделие, размер и место вышивки — калькулятор покажет предварительный диапазон цены и сформирует текст заказа.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/kalkulyator" },
  openGraph: {
    title: `${title} — Своя история`,
    description,
    url: "/kalkulyator",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Калькулятор стоимости вышивки — Своя история" }],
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
