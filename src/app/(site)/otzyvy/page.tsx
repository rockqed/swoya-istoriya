import type { Metadata } from "next";
import { ReviewsView } from "@/components/pages/ReviewsView";

const title = "Отзывы клиентов";
const description =
  "Отзывы клиентов студии машинной вышивки «Своя история» в Чите. Раздел скоро пополнится историями моих заказчиков.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/otzyvy" },
  openGraph: {
    title: `${title} — Своя история`,
    description,
    url: "/otzyvy",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Отзывы — Своя история" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} — Своя история`,
    description,
    images: ["/og-image.jpg"],
  },
};

export default function OtzyvyPage() {
  return <ReviewsView />;
}
