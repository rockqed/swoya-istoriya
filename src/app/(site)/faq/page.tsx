import type { Metadata } from "next";
import { FaqView } from "@/components/pages/FaqView";

const title = "FAQ — частые вопросы о машинной вышивке и заказах";
const description =
  "Как оформить заказ на машинную вышивку, сколько это стоит, можно ли принести своё изделие, есть ли доставка по России и сколько занимает изготовление — ответы студии «Своя история».";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/faq" },
  openGraph: {
    title: `${title} — Своя история`,
    description,
    url: "/faq",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Частые вопросы — Своя история" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} — Своя история`,
    description,
    images: ["/og-image.jpg"],
  },
};

export default function FaqPage() {
  return <FaqView />;
}
