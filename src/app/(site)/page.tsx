import type { Metadata } from "next";
import { HomeView } from "@/components/home/HomeView";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: { absolute: "Своя история — машинная вышивка в Чите" },
  description: siteConfig.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    siteName: siteConfig.name,
    url: "/",
    title: "Своя история — машинная вышивка в Чите",
    description: siteConfig.description,
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Своя история — студия машинной вышивки в Чите",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Своя история — машинная вышивка в Чите",
    description: siteConfig.description,
    images: ["/og-image.jpg"],
  },
};

export default function HomePage() {
  return <HomeView />;
}
