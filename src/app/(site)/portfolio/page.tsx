import type { Metadata } from "next";
import { PortfolioView } from "@/components/portfolio/PortfolioView";

const title = "Портфолио — вышивка на одежде, подарки и корпоративный мерч";
const description =
  "Примеры работ студии «Своя история» в Чите: вышивка на худи и футболках, халатах и полотенцах, парные комплекты, подушки, фартуки, логотипы и шевроны, игрушки и метрики, шопперы и вышивка по фото.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/portfolio" },
  openGraph: {
    title: `${title} — Своя история`,
    description,
    url: "/portfolio",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "Портфолио студии «Своя история»" }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${title} — Своя история`,
    description,
    images: ["/og-image.jpg"],
  },
};

export default function PortfolioPage() {
  return <PortfolioView />;
}
