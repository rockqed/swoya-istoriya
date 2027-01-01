import type { Metadata, Viewport } from "next";
import "./globals.css";
import { siteConfig } from "@/config/site";

const siteUrl = siteConfig.url;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${siteConfig.name} — машинная вышивка в Чите`,
    template: `%s — ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [...siteConfig.keywords],
  applicationName: siteConfig.name,
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  category: "shopping",
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "ru_RU",
    url: "/",
    siteName: siteConfig.name,
    title: `${siteConfig.name} — машинная вышивка в Чите`,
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
    title: `${siteConfig.name} — машинная вышивка в Чите`,
    description: siteConfig.description,
    images: ["/og-image.jpg"],
  },
  formatDetection: {
    telephone: false,
    address: false,
    email: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0A0A0A" },
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
  ],
};

/** Тема по умолчанию — тёмная; если пользователь выбрал светлую, снимаем класс до первой отрисовки. */
const themeInitScript = `(function(){try{var t=localStorage.getItem('si-theme');if(t==='light'){document.documentElement.classList.remove('dark');}else{document.documentElement.classList.add('dark');}}catch(e){document.documentElement.classList.add('dark');}})();`;

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${siteUrl}/#business`,
  name: siteConfig.name,
  legalName: siteConfig.legalName,
  description: siteConfig.description,
  url: siteUrl,
  logo: `${siteUrl}/logo.png`,
  image: [`${siteUrl}/og-image.jpg`],
  telephone: siteConfig.phoneRaw,
  priceRange: "от 800 ₽",
  currenciesAccepted: "RUB",
  paymentAccepted: "Наличные, банковская карта, перевод",
  slogan: "Ваша история, вышитая с любовью",
  founder: { "@type": "Person", name: "Ирина" },
  address: {
    "@type": "PostalAddress",
    streetAddress: "ул. Костюшко-Григоровича, 44, ТЦ «Фестиваль», 2 этаж, бутик 55",
    addressLocality: siteConfig.address.city,
    addressRegion: siteConfig.address.region,
    postalCode: siteConfig.address.postalCode,
    addressCountry: "RU",
  },
  geo: {
    "@type": "GeoCoordinates",
    latitude: siteConfig.address.coords.lat,
    longitude: siteConfig.address.coords.lon,
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: siteConfig.hours.open,
      closes: siteConfig.hours.close,
    },
  ],
  sameAs: [
    siteConfig.socials.vk.url,
    siteConfig.socials.instagram.url,
    siteConfig.socials.max.url,
  ],
  hasMap: siteConfig.map.externalUrl,
  areaServed: [
    { "@type": "City", name: "Чита" },
    { "@type": "Country", name: "Россия" },
  ],
  contactPoint: [
    {
      "@type": "ContactPoint",
      telephone: siteConfig.phoneRaw,
      contactType: "customer service",
      availableLanguage: ["Russian"],
      areaServed: "RU",
    },
  ],
  makesOffer: [
    {
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: "Машинная вышивка на изделиях",
        description:
          "Имена, даты, логотипы и рисунки на халатах, полотенцах, худи, футболках, подушках и метриках",
      },
      priceSpecification: {
        "@type": "PriceSpecification",
        priceCurrency: "RUB",
        minPrice: 800,
      },
    },
    {
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: "Корпоративная вышивка и мерч",
        description: "Брендирование одежды, шевроны и нашивки, партии от одного изделия",
      },
    },
    {
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: "Пошив изделий под вышивку",
        description: "Подбор ткани, пошив и вышивка под ключ",
      },
    },
  ],
};

function supabasePreconnectOrigin(): string | null {
  const raw = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
  if (!raw) return null;
  try {
    return new URL(raw).origin;
  } catch {
    return null;
  }
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const supabaseOrigin = supabasePreconnectOrigin();
  return (
    <html lang="ru" className="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        {supabaseOrigin ? (
          <>
            <link rel="preconnect" href={supabaseOrigin} crossOrigin="anonymous" />
            <link rel="dns-prefetch" href={supabaseOrigin} />
          </>
        ) : null}
      </head>
      <body className="min-h-screen bg-bg font-sans text-fg antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
