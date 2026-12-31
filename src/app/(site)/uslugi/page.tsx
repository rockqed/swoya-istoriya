import type { Metadata } from "next";
import { UslugiView } from "@/components/pages/UslugiView";

const title = "Услуги — вышивка на изделиях, корпоративный мерч и пошив";
const description =
  "Машинная вышивка на халатах, худи и детских вещах, корпоративная вышивка логотипов на футболках и поло, пошив изделий и подбор тканей в студии «Своя история», Чита.";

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
