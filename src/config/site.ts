export const siteConfig = {
  name: "Своя история",
  legalName: "Студия машинной вышивки «Своя история»",
  tagline: "Студия машинной вышивки в Чите",
  url: (process.env.NEXT_PUBLIC_SITE_URL || "https://swoya-istoriya.ru").replace(/\/+$/, ""),
  title: "Своя история — машинная вышивка в Чите",
  description:
    "Машинная вышивка в Чите на заказ: имена, даты, логотипы, корпоративный мерч и пошив изделий под вышивку. Студия в ТЦ «Фестиваль», более 3000 работ, доставка по России.",
  keywords: [
    "машинная вышивка Чита",
    "вышивка на заказ Чита",
    "корпоративная вышивка Чита",
    "вышивка логотипов",
    "студия вышивки Забайкалье",
    "вышивка на одежде",
    "вышивка на халатах",
    "вышивка на полотенцах",
    "шевроны на заказ",
    "метрика для новорождённого",
    "пошив изделий Чита",
    "Своя история",
  ],
  phone: "+7 964 465-33-00",
  phoneHref: "tel:+79644653300",
  phoneRaw: "+79644653300",
  address: {
    city: "Чита",
    region: "Забайкальский край",
    postalCode: "672000",
    street: "ул. Костюшко-Григоровича, 44",
    mall: "ТЦ Фестиваль",
    floor: "2 этаж, бутик 55",
    short: "ТЦ Фестиваль, 2 этаж, бутик 55",
    full: "ТЦ Фестиваль, ул. Костюшко-Григоровича, 44, 2 этаж, бутик 55, Чита",
    coords: { lat: 52.03822, lon: 113.496396 },
  },
  hours: {
    short: "Пн–Пт: 10:00–18:00",
    detailed: "Понедельник – пятница, 10:00–18:00",
    note: "Суббота и воскресенье — выходные",
    open: "10:00",
    close: "18:00",
  },
  stats: {
    works: "3000+",
    worksLabel: "вышитых вещей",
    experience: "10+ лет",
    experienceLabel: "опыта в машинной вышивке",
    delivery: "По РФ",
    deliveryLabel: "доставка по всей России",
  },
  socials: {
    instagram: {
      label: "Instagram",
      handle: "@swoya_istoriya",
      url: "https://www.instagram.com/swoya_istoriya/",
    },
    vk: {
      label: "ВКонтакте",
      handle: "vk.ru/swoya_istoriya",
      url: "https://vk.ru/swoya_istoriya",
      // Прямая ссылка на чат с сообществом (id сообщества 46126471)
      chatUrl: "https://vk.ru/write-46126471",
    },
    max: {
      label: "MAX",
      handle: "web.max.ru/40448964",
      url: "https://web.max.ru/40448964",
    },
  },
  map: {
    embedUrl:
      "https://yandex.ru/map-widget/v1/?ll=113.496396%2C52.03822&z=17&pt=113.496396%2C52.03822%2Cpm2rdm",
    externalUrl: "https://yandex.ru/maps/org/svoya_istoriya/133428970057/",
  },
} as const;

export type SiteConfig = typeof siteConfig;
