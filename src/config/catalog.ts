import type { Category, Complexity, ItemType, PositionId } from "@/types";

export const CATEGORY_ORDER: Category[] = [
  "hoodies",
  "tshirts",
  "robes",
  "towels",
  "paired",
  "pillows",
  "aprons",
  "logos",
  "toys-metrics",
  "shoppers",
  "photo-embroidery",
];

export const CATEGORIES: Record<Category, { label: string; description: string }> = {
  hoodies: { label: "Худи", description: "Худи и толстовки с вышивкой" },
  tshirts: { label: "Футболки", description: "Футболки, поло и лонгсливы с вышивкой" },
  robes: { label: "Халаты", description: "Халаты с именной и подарочной вышивкой" },
  towels: { label: "Полотенца", description: "Полотенца с именем, датой или рисунком" },
  paired: { label: "Парные", description: "Парные комплекты и вещи для двоих" },
  pillows: { label: "Подушки", description: "Подушки и текстиль для дома с вышивкой" },
  aprons: { label: "Фартуки", description: "Фартуки для дома, кофеен и мастерских" },
  logos: { label: "Логотипы", description: "Логотипы, шевроны и брендирование" },
  "toys-metrics": { label: "Игрушки и метрики", description: "Игрушки, метрики и детские работы" },
  shoppers: { label: "Шопперы", description: "Шопперы и сумки с вышивкой" },
  "photo-embroidery": { label: "Вышивка по фото", description: "Портреты и сюжеты, вышитые по фотографии" },
};

export const POSITIONS: Record<PositionId, { label: string; short: string }> = {
  chest_left: { label: "Грудь слева", short: "Грудь слева" },
  chest_center: { label: "Грудь по центру", short: "По центру" },
  chest_right: { label: "Грудь справа", short: "Грудь справа" },
  back: { label: "Спина", short: "Спина" },
  sleeve: { label: "Рукав", short: "Рукав" },
  hood: { label: "Капюшон", short: "Капюшон" },
  bottom: { label: "Низ изделия", short: "Низ изделия" },
  center: { label: "По центру", short: "По центру" },
};

export const POSITION_ORDER: PositionId[] = [
  "chest_left",
  "chest_center",
  "chest_right",
  "back",
  "sleeve",
  "hood",
  "bottom",
  "center",
];

export interface ItemTypeMeta {
  label: string;
  shortLabel: string;
  description: string;
  positions: PositionId[];
  /** Значения по умолчанию — совпадают с начальными данными pricing */
  defaults: {
    base_price: number;
    price_per_cm2: number;
    sewing_price: number;
  };
}

const ALL_POSITIONS: PositionId[] = [
  "chest_left",
  "chest_center",
  "chest_right",
  "back",
  "sleeve",
  "hood",
  "bottom",
  "center",
];

export const ITEM_TYPES: Record<ItemType, ItemTypeMeta> = {
  tshirt: {
    label: "Футболка",
    shortLabel: "Футболка",
    description: "Вышивка на груди, спине, рукаве или у низа",
    positions: ["chest_left", "chest_center", "chest_right", "back", "sleeve", "bottom"],
    defaults: { base_price: 0, price_per_cm2: 8, sewing_price: 800 },
  },
  hoodie: {
    label: "Худи / Толстовка",
    shortLabel: "Худи",
    description: "Плотный трикотаж, вышивка на груди, спине и капюшоне",
    positions: ["chest_left", "chest_center", "chest_right", "back", "sleeve", "hood", "bottom"],
    defaults: { base_price: 500, price_per_cm2: 8, sewing_price: 1800 },
  },
  towel: {
    label: "Полотенце",
    shortLabel: "Полотенце",
    description: "Махровое полотенце с именем, датой или рисунком",
    positions: ["center", "bottom"],
    defaults: { base_price: 300, price_per_cm2: 8, sewing_price: 500 },
  },
  robe: {
    label: "Халат",
    shortLabel: "Халат",
    description: "Халат с именной или подарочной вышивкой",
    positions: ["chest_left", "chest_right", "back", "sleeve", "bottom"],
    defaults: { base_price: 800, price_per_cm2: 8, sewing_price: 1600 },
  },
  pillow: {
    label: "Подушка",
    shortLabel: "Подушка",
    description: "Декоративная или автомобильная подушка с вышивкой",
    positions: ["center"],
    defaults: { base_price: 400, price_per_cm2: 8, sewing_price: 700 },
  },
  metric: {
    label: "Метрика",
    shortLabel: "Метрика",
    description: "Панно с именем, датой, ростом и весом малыша",
    positions: ["center"],
    defaults: { base_price: 600, price_per_cm2: 8, sewing_price: 800 },
  },
  patch: {
    label: "Шеврон / Аппликация",
    shortLabel: "Шеврон",
    description: "Шевроны и нашивки с логотипом, надписью или рисунком",
    positions: ["center"],
    defaults: { base_price: 200, price_per_cm2: 8, sewing_price: 150 },
  },
  custom: {
    label: "Своё изделие",
    shortLabel: "Своё изделие",
    description: "Любая вещь, которую вы принесёте или закажете",
    positions: ALL_POSITIONS,
    defaults: { base_price: 0, price_per_cm2: 8, sewing_price: 0 },
  },
};

export const ITEM_TYPE_ORDER: ItemType[] = [
  "tshirt",
  "hoodie",
  "towel",
  "robe",
  "pillow",
  "metric",
  "patch",
  "custom",
];

export const COMPLEXITIES: Record<
  Complexity,
  { label: string; description: string; hint: string; multiplierKey: keyof PricingItemMultipliers }
> = {
  simple: {
    label: "Простая",
    description: "Текст, имя, дата или готовый логотип",
    hint: "× 1.0",
    multiplierKey: "complexity_simple",
  },
  medium: {
    label: "Средняя",
    description: "Рисунок с несколькими элементами и цветами",
    hint: "× 1.3",
    multiplierKey: "complexity_medium",
  },
  complex: {
    label: "Сложная",
    description: "Вышивка по фотографии, портрет, много деталей",
    hint: "× 1.8",
    multiplierKey: "complexity_complex",
  },
};

export type PricingItemMultipliers = {
  complexity_simple: number;
  complexity_medium: number;
  complexity_complex: number;
};

export const COMPLEXITY_ORDER: Complexity[] = ["simple", "medium", "complex"];

export const DEFAULT_CALCULATOR_SETTINGS = {
  rounding: 10,
  minPrice: 0,
};
