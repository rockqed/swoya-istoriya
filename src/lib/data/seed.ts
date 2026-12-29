import { DEFAULT_CALCULATOR_SETTINGS, ITEM_TYPE_ORDER } from "@/config/catalog";
import { defaultPricingRow } from "@/lib/calculator";
import type {
  CalculatorSettings,
  FaqItem,
  PortfolioItem,
  PricingItem,
  ReviewItem,
} from "@/types";

/** Демо-портфолио: временные иллюстрации, пока нет реальных фото. */
export const seedPortfolio: PortfolioItem[] = [
  {
    id: "demo-robe",
    title: "Халат с именной вышивкой",
    description:
      "Мягкий махровый халат с именной вышивкой на груди. Идея для подарка маме, подруге или невесте: подберём цвет ниток, шрифт и оформление.",
    price: 1900,
    category: "robes",
    image_url: "/demo/robe.webp",
    created_at: "2026-12-20T10:00:00+00:00",
  },
  {
    id: "demo-hoodie-personal",
    title: "Худи с именем и катушкой ниток",
    description:
      "Плотное худи с минималистичной вышивкой: имя и маленькая катушка ниток. Можно выбрать цвет изделия, ниток и расположение вышивки.",
    price: 2900,
    category: "hoodies",
    image_url: "/demo/hoodie_personal.webp",
    created_at: "2026-12-14T10:00:00+00:00",
  },
  {
    id: "demo-metric",
    title: "Метрика для новорождённого «Мирон»",
    description:
      "Панно в деревянных пяльцах с именем, облаками, радугой и зайкой. Отличный подарок на выписку, день рождения или крестины.",
    price: 2500,
    category: "toys-metrics",
    image_url: "/demo/metric.webp",
    created_at: "2026-12-05T10:00:00+00:00",
  },
  {
    id: "demo-tshirts-team",
    title: "Футболки для команды",
    description:
      "Комплект футболок с корпоративным логотипом на груди. Плотная вышивка, которая выдерживает частые стирки и сохраняет форму.",
    price: 1500,
    category: "tshirts",
    image_url: "/demo/tshirts_team.webp",
    created_at: "2026-11-27T10:00:00+00:00",
  },
  {
    id: "demo-kids-sweatshirt",
    title: "Детская толстовка с динозавриком",
    description:
      "Яркая вышивка с динозавром и звёздами — любимый свитшот ребёнка. Можно добавить имя и выбрать цвет по вкусу.",
    price: 1800,
    category: "hoodies",
    image_url: "/demo/kids_sweatshirt.webp",
    created_at: "2026-11-18T10:00:00+00:00",
  },
  {
    id: "demo-hoodie-corporate",
    title: "Худи с логотипом на спине",
    description:
      "Брендированное худи для сотрудников: крупный логотип на спине и аккуратная вышивка на груди. Подойдёт для команды, мероприятия или подарка партнёрам.",
    price: 3200,
    category: "hoodies",
    image_url: "/demo/hoodie_corporate.webp",
    created_at: "2026-11-09T10:00:00+00:00",
  },
  {
    id: "demo-bunny-towel",
    title: "Детское полотенце с зайкой",
    description:
      "Нежное махровое полотенце с вышивкой-зайкой и цветком. Приятный подарок для малыша и его родителей.",
    price: 900,
    category: "towels",
    image_url: "/demo/bunny_towel.webp",
    created_at: "2026-10-29T10:00:00+00:00",
  },
  {
    id: "demo-patch-zab",
    title: "Шеврон «Забайкалье»",
    description:
      "Шеврон с горами и солнцем в фирменных цветах. Выполним в любой форме и расцветке — для формы, рюкзака или подарочной упаковки.",
    price: 350,
    category: "logos",
    image_url: "/demo/patch_zab.webp",
    created_at: "2026-10-17T10:00:00+00:00",
  },
  {
    id: "demo-polo-corporate",
    title: "Поло с логотипом компании",
    description:
      "Корпоративные поло с вышитым логотипом на груди. Подходят для офиса, персонала и мероприятий.",
    price: 2200,
    category: "tshirts",
    image_url: "/demo/polo_corporate.webp",
    created_at: "2026-10-02T10:00:00+00:00",
  },
  {
    id: "demo-car-pillow",
    title: "Подушка-подголовник в авто",
    description:
      "Подушка в автомобиль с вышитым логотипом или надписью. Сделаем в подарок или для автопарка компании.",
    price: 1100,
    category: "pillows",
    image_url: "/demo/car_pillow.webp",
    created_at: "2026-09-21T10:00:00+00:00",
  },
  {
    id: "demo-towel",
    title: "Полотенце с цветочным венком",
    description:
      "Махровое полотенце с вышивкой-венком из цветов. Тёплый подарок без повода — с именем или коротким пожеланием.",
    price: 1200,
    category: "towels",
    image_url: "/demo/towel.webp",
    created_at: "2026-09-08T10:00:00+00:00",
  },
  {
    id: "demo-patch-name",
    title: "Нашивка с фамилией",
    description:
      "Именная нашивка на форму или куртку. Вышьем фамилию, имя или название подразделения.",
    price: 250,
    category: "logos",
    image_url: "/demo/patch_name.webp",
    created_at: "2026-08-25T10:00:00+00:00",
  },
  {
    id: "demo-apron-cafe",
    title: "Фартук для кофейни",
    description:
      "Льняной фартук с вышивкой кофейни. Разработаем макет и подберём нитки в цвет вашего бренда.",
    price: 1800,
    category: "aprons",
    image_url: "/demo/apron_cafe.webp",
    created_at: "2026-08-11T10:00:00+00:00",
  },
  {
    id: "demo-car-headrest",
    title: "Чехлы на подголовники",
    description:
      "Комплект чехлов на подголовники с вышивкой. Индивидуальный подход к каждому заказу и аккуратная посадка.",
    price: 1600,
    category: "pillows",
    image_url: "/demo/car_headrest.webp",
    created_at: "2026-07-30T10:00:00+00:00",
  },
];

export function seedPricing(): PricingItem[] {
  return ITEM_TYPE_ORDER.map((itemType) => defaultPricingRow(itemType));
}

export const seedSettings: CalculatorSettings = { ...DEFAULT_CALCULATOR_SETTINGS };

export const seedFaq: FaqItem[] = [
  {
    id: "faq-order",
    question: "Как оформить заказ на вышивку?",
    answer:
      "Выберите параметры в калькуляторе, скопируйте готовый текст заказа и напишите нам во ВКонтакте или позвоните. Можно также прийти в студию в ТЦ «Фестиваль» — обсудим макет, материалы и сроки.",
  },
  {
    id: "faq-price",
    question: "Сколько стоит вышивка?",
    answer:
      "Стоимость зависит от изделия, размера вышивки и сложности рисунка. Примерную сумму можно рассчитать в калькуляторе, а точную мы подтвердим после просмотра макета.",
  },
  {
    id: "faq-own-item",
    question: "Можно ли принести своё изделие?",
    answer:
      "Да, приносите свою вещь — подберём расположение вышивки и согласуем макет. Если подходящего изделия нет, поможем с пошивом под вышивку.",
  },
  {
    id: "faq-delivery",
    question: "Есть ли доставка по России?",
    answer:
      "Да, отправляем готовые заказы по всей России. Способ и стоимость доставки зависят от города — уточним при оформлении заказа.",
  },
  {
    id: "faq-time",
    question: "Сколько времени занимает изготовление?",
    answer:
      "Срок зависит от объёма работы и загрузки студии. Небольшую вышивку обычно делаем быстро, точный срок назовём после согласования макета.",
  },
];

export const seedReviews: ReviewItem[] = [];
